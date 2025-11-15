const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Create event
 */
exports.createEvent = async (req, res) => {
  try {
    const {
      club_id,
      event_name,
      event_type,
      description,
      venue,
      start_time,
      end_time,
      max_participants,
      registration_deadline
    } = req.body;

    // Generate unique QR code data
    const qrData = uuidv4();

    const { data: event, error } = await supabaseAdmin
      .from('events')
      .insert([{
        club_id,
        event_name,
        event_type,
        description,
        venue,
        start_time,
        end_time,
        max_participants,
        registration_deadline,
        qr_code_data: qrData,
        created_by: req.user.id,
        event_status: 'draft'
      }])
      .select()
      .single();

    if (error) throw error;

    // Generate QR code image
    const qrCodeUrl = await QRCode.toDataURL(qrData);

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: {
        ...event,
        qr_code_url: qrCodeUrl
      }
    });
  } catch (error) {
    logger.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create event'
    });
  }
};

/**
 * Submit event for approval
 */
exports.submitForApproval = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { faculty_approvers, dean_id } = req.body;

    // Update event status
    await supabaseAdmin
      .from('events')
      .update({ event_status: 'pending_approval' })
      .eq('id', eventId);

    // Create approval requests
    const approvalRecords = [];

    // Faculty approvals
    for (const facultyId of faculty_approvers) {
      approvalRecords.push({
        event_id: eventId,
        approver_type: 'faculty',
        approver_id: facultyId
      });
    }

    // Dean approval
    if (dean_id) {
      approvalRecords.push({
        event_id: eventId,
        approver_type: 'dean',
        approver_id: dean_id
      });
    }

    await supabaseAdmin
      .from('event_approvals')
      .insert(approvalRecords);

    res.json({
      success: true,
      message: 'Event submitted for approval'
    });
  } catch (error) {
    logger.error('Submit for approval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit event for approval'
    });
  }
};

/**
 * Approve/Reject event
 */
exports.processEventApproval = async (req, res) => {
  try {
    const { approvalId } = req.params;
    const { status, comments } = req.body; // approved/rejected

    await supabaseAdmin
      .from('event_approvals')
      .update({
        status,
        comments,
        approved_at: new Date().toISOString()
      })
      .eq('id', approvalId)
      .eq('approver_id', req.user.id);

    // Check if all approvals are complete
    const { data: approval } = await supabaseAdmin
      .from('event_approvals')
      .select('event_id')
      .eq('id', approvalId)
      .single();

    const { data: allApprovals } = await supabaseAdmin
      .from('event_approvals')
      .select('status')
      .eq('event_id', approval.event_id);

    const allApproved = allApprovals.every(a => a.status === 'approved');
    const anyRejected = allApprovals.some(a => a.status === 'rejected');

    if (allApproved) {
      await supabaseAdmin
        .from('events')
        .update({ event_status: 'approved' })
        .eq('id', approval.event_id);
    } else if (anyRejected) {
      await supabaseAdmin
        .from('events')
        .update({ event_status: 'draft' })
        .eq('id', approval.event_id);
    }

    res.json({
      success: true,
      message: `Event ${status} successfully`
    });
  } catch (error) {
    logger.error('Process approval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process approval'
    });
  }
};

/**
 * Register for event
 */
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Check event capacity
    const { data: event } = await supabaseAdmin
      .from('events')
      .select('max_participants')
      .eq('id', eventId)
      .single();

    if (event?.max_participants) {
      const { count } = await supabaseAdmin
        .from('event_registrations')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', eventId)
        .eq('registration_status', 'registered');

      if (count >= event.max_participants) {
        return res.status(400).json({
          success: false,
          message: 'Event is full'
        });
      }
    }

    const { data: registration, error } = await supabaseAdmin
      .from('event_registrations')
      .insert([{
        event_id: eventId,
        user_id: req.user.id
      }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({
          success: false,
          message: 'Already registered for this event'
        });
      }
      throw error;
    }

    res.status(201).json({
      success: true,
      message: 'Registered successfully',
      data: registration
    });
  } catch (error) {
    logger.error('Event registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register for event'
    });
  }
};

/**
 * Get all events
 */
exports.getAllEvents = async (req, res) => {
  try {
    const { club_id, event_type, event_status, upcoming } = req.query;

    let query = supabaseAdmin
      .from('events')
      .select(`
        *,
        clubs(club_name, logo_url),
        event_registrations(count)
      `);

    if (club_id) query = query.eq('club_id', club_id);
    if (event_type) query = query.eq('event_type', event_type);
    if (event_status) query = query.eq('event_status', event_status);
    if (upcoming === 'true') {
      query = query.gte('start_time', new Date().toISOString());
    }

    query = query.order('start_time', { ascending: true });

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events'
    });
  }
};

/**
 * Get event by ID
 */
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: event, error } = await supabaseAdmin
      .from('events')
      .select(`
        *,
        clubs(club_name, logo_url, club_code),
        event_registrations(count),
        attendance(count),
        event_approvals(
          approver_type,
          status,
          comments,
          users(full_name)
        )
      `)
      .eq('id', id)
      .single();

    if (error || !event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Generate QR code if event is approved
    let qr_code_url = null;
    if (event.event_status === 'approved' && event.qr_code_data) {
      qr_code_url = await QRCode.toDataURL(event.qr_code_data);
    }

    res.json({
      success: true,
      data: {
        ...event,
        qr_code_url
      }
    });
  } catch (error) {
    logger.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event'
    });
  }
};

/**
 * Submit event report
 */
exports.submitEventReport = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { report_text, participants_count, feedback_summary } = req.body;

    const { data: report, error } = await supabaseAdmin
      .from('event_reports')
      .insert([{
        event_id: eventId,
        submitted_by: req.user.id,
        report_text,
        participants_count,
        feedback_summary
      }])
      .select()
      .single();

    if (error) throw error;

    // Update event status
    await supabaseAdmin
      .from('events')
      .update({ event_status: 'completed' })
      .eq('id', eventId);

    res.status(201).json({
      success: true,
      message: 'Event report submitted successfully',
      data: report
    });
  } catch (error) {
    logger.error('Submit event report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit event report'
    });
  }
};

/**
 * Get event statistics
 */
exports.getEventStatistics = async (req, res) => {
  try {
    const { eventId } = req.params;

    const { data: stats, error } = await supabaseAdmin
      .from('event_statistics')
      .select('*')
      .eq('event_id', eventId)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Get event statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event statistics'
    });
  }
};
