const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Mark attendance via QR scan
 */
exports.markAttendanceQR = async (req, res) => {
  try {
    const { qr_code_data, device_id, latitude, longitude } = req.body;

    // Find event by QR code
    const { data: event } = await supabaseAdmin
      .from('events')
      .select('id, event_name, club_id')
      .eq('qr_code_data', qr_code_data)
      .eq('event_status', 'approved')
      .single();

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Invalid QR code or event not found'
      });
    }

    // Check if user is registered
    const { data: registration } = await supabaseAdmin
      .from('event_registrations')
      .select('id')
      .eq('event_id', event.id)
      .eq('user_id', req.user.id)
      .single();

    if (!registration) {
      return res.status(400).json({
        success: false,
        message: 'You must register for this event first'
      });
    }

    // Mark attendance
    const { data: attendance, error } = await supabaseAdmin
      .from('attendance')
      .insert([{
        event_id: event.id,
        user_id: req.user.id,
        attendance_type: 'qr_scan',
        device_id,
        latitude,
        longitude
      }])
      .select()
      .single();

    if (error) {
      if (error.message.includes('already marked')) {
        return res.status(400).json({
          success: false,
          message: 'Attendance already marked for this event'
        });
      }
      throw error;
    }

    // Award points
    await supabaseAdmin
      .from('user_points')
      .insert([{
        user_id: req.user.id,
        club_id: event.club_id,
        points: 20,
        activity_type: 'event_attendance',
        activity_id: event.id,
        academic_year: new Date().getFullYear().toString()
      }]);

    res.json({
      success: true,
      message: 'Attendance marked successfully',
      data: {
        ...attendance,
        points_earned: 20
      }
    });
  } catch (error) {
    logger.error('Mark attendance QR error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark attendance'
    });
  }
};

/**
 * Mark attendance manually (by organizer)
 */
exports.markAttendanceManual = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { user_ids } = req.body; // Array of user IDs

    const attendanceRecords = user_ids.map(userId => ({
      event_id: eventId,
      user_id: userId,
      attendance_type: 'manual',
      marked_by: req.user.id
    }));

    const { data, error } = await supabaseAdmin
      .from('attendance')
      .insert(attendanceRecords)
      .select();

    if (error) throw error;

    // Award points to attendees
    const pointRecords = user_ids.map(userId => ({
      user_id: userId,
      points: 20,
      activity_type: 'event_attendance',
      activity_id: eventId,
      academic_year: new Date().getFullYear().toString()
    }));

    await supabaseAdmin
      .from('user_points')
      .insert(pointRecords);

    res.json({
      success: true,
      message: `Attendance marked for ${data.length} users`,
      data
    });
  } catch (error) {
    logger.error('Mark attendance manual error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark attendance'
    });
  }
};

/**
 * Get attendance for event
 */
exports.getEventAttendance = async (req, res) => {
  try {
    const { eventId } = req.params;

    const { data: attendance, error } = await supabaseAdmin
      .from('attendance')
      .select(`
        *,
        users(full_name, email, roll_number, profile_photo_url)
      `)
      .eq('event_id', eventId)
      .order('marked_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    logger.error('Get event attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attendance'
    });
  }
};

/**
 * Get user attendance history
 */
exports.getUserAttendance = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;

    const { data: attendance, error } = await supabaseAdmin
      .from('attendance')
      .select(`
        *,
        events(event_name, event_type, start_time, clubs(club_name))
      `)
      .eq('user_id', userId)
      .order('marked_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    logger.error('Get user attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attendance history'
    });
  }
};
