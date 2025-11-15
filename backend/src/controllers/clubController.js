const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Get all clubs
 */
exports.getAllClubs = async (req, res) => {
  try {
    const { category, is_active = true } = req.query;
    
    let query = supabaseAdmin
      .from('clubs')
      .select(`
        *,
        club_members!inner(count),
        faculty_coordinators(
          users(full_name, email, department)
        )
      `);

    if (category) {
      query = query.eq('category', category);
    }
    
    if (is_active !== undefined) {
      query = query.eq('is_active', is_active);
    }

    const { data, error } = await query.eq('is_approved', true);

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get clubs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clubs'
    });
  }
};

/**
 * Get club by ID
 */
exports.getClubById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: club, error } = await supabaseAdmin
      .from('clubs')
      .select(`
        *,
        club_members(
          user_id,
          is_core_team,
          is_old_core,
          roles(role_name, role_level),
          users(full_name, profile_photo_url, batch_year, department)
        ),
        faculty_coordinators(
          users(full_name, email, department, phone)
        )
      `)
      .eq('id', id)
      .single();

    if (error || !club) {
      return res.status(404).json({
        success: false,
        message: 'Club not found'
      });
    }

    res.json({
      success: true,
      data: club
    });
  } catch (error) {
    logger.error('Get club error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch club'
    });
  }
};

/**
 * Create club proposal
 */
exports.createClubProposal = async (req, res) => {
  try {
    const { club_name, category, purpose, mentor_id } = req.body;

    const { data: proposal, error } = await supabaseAdmin
      .from('club_proposals')
      .insert([{
        club_name,
        category,
        purpose,
        proposed_by: req.user.id,
        mentor_id
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Club proposal submitted successfully',
      data: proposal
    });
  } catch (error) {
    logger.error('Create club proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create club proposal'
    });
  }
};

/**
 * Join club request
 */
exports.requestJoinClub = async (req, res) => {
  try {
    const { clubId } = req.params;
    const { message } = req.body;

    // Check if already a member
    const { data: existingMember } = await supabaseAdmin
      .from('club_members')
      .select('id')
      .eq('club_id', clubId)
      .eq('user_id', req.user.id)
      .is('left_at', null)
      .single();

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this club'
      });
    }

    const { data: joinRequest, error } = await supabaseAdmin
      .from('club_join_requests')
      .insert([{
        club_id: clubId,
        user_id: req.user.id,
        message
      }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        return res.status(400).json({
          success: false,
          message: 'Join request already pending'
        });
      }
      throw error;
    }

    res.status(201).json({
      success: true,
      message: 'Join request submitted successfully',
      data: joinRequest
    });
  } catch (error) {
    logger.error('Join club request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit join request'
    });
  }
};

/**
 * Get club join requests (for club admins)
 */
exports.getClubJoinRequests = async (req, res) => {
  try {
    const { clubId } = req.params;
    const { status = 'pending' } = req.query;

    const { data: requests, error } = await supabaseAdmin
      .from('club_join_requests')
      .select(`
        *,
        users(full_name, email, roll_number, batch_year, department, cgpa, profile_photo_url)
      `)
      .eq('club_id', clubId)
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    logger.error('Get join requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch join requests'
    });
  }
};

/**
 * Approve/Reject join request
 */
exports.processJoinRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, role_id } = req.body; // status: approved/rejected

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    // Get the join request
    const { data: joinRequest } = await supabaseAdmin
      .from('club_join_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (!joinRequest) {
      return res.status(404).json({
        success: false,
        message: 'Join request not found'
      });
    }

    // Update join request
    await supabaseAdmin
      .from('club_join_requests')
      .update({
        status,
        processed_by: req.user.id,
        processed_at: new Date().toISOString()
      })
      .eq('id', requestId);

    // If approved, add as member
    if (status === 'approved') {
      // Get default Member role if role_id not provided
      let finalRoleId = role_id;
      if (!finalRoleId) {
        const { data: memberRole } = await supabaseAdmin
          .from('roles')
          .select('id')
          .eq('role_name', 'Member')
          .single();
        finalRoleId = memberRole?.id;
      }

      await supabaseAdmin
        .from('club_members')
        .insert([{
          club_id: joinRequest.club_id,
          user_id: joinRequest.user_id,
          role_id: finalRoleId,
          academic_year: new Date().getFullYear().toString()
        }]);

      // Award points for joining
      await supabaseAdmin
        .from('user_points')
        .insert([{
          user_id: joinRequest.user_id,
          club_id: joinRequest.club_id,
          points: 10,
          activity_type: 'registration',
          academic_year: new Date().getFullYear().toString()
        }]);
    }

    res.json({
      success: true,
      message: `Join request ${status} successfully`
    });
  } catch (error) {
    logger.error('Process join request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process join request'
    });
  }
};

/**
 * Update member role
 */
exports.updateMemberRole = async (req, res) => {
  try {
    const { clubId, userId } = req.params;
    const { role_id, is_core_team } = req.body;

    const { data: updatedMember, error } = await supabaseAdmin
      .from('club_members')
      .update({
        role_id,
        is_core_team
      })
      .eq('club_id', clubId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;

    // Log audit
    await supabaseAdmin.from('audit_logs').insert([{
      user_id: req.user.id,
      action: 'MEMBER_ROLE_UPDATED',
      entity_type: 'club_member',
      entity_id: updatedMember.id,
      new_values: { role_id, is_core_team }
    }]);

    res.json({
      success: true,
      message: 'Member role updated successfully',
      data: updatedMember
    });
  } catch (error) {
    logger.error('Update member role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update member role'
    });
  }
};

/**
 * Remove club member
 */
exports.removeMember = async (req, res) => {
  try {
    const { clubId, userId } = req.params;

    await supabaseAdmin
      .from('club_members')
      .update({ left_at: new Date().toISOString() })
      .eq('club_id', clubId)
      .eq('user_id', userId);

    res.json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    logger.error('Remove member error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove member'
    });
  }
};

/**
 * Get club performance/stats
 */
exports.getClubStats = async (req, res) => {
  try {
    const { clubId } = req.params;

    const { data: stats, error } = await supabaseAdmin
      .from('club_performance')
      .select('*')
      .eq('club_id', clubId)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Get club stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch club stats'
    });
  }
};
