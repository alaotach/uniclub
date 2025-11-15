const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Get all users (admin only)
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { is_active, search } = req.query;

    let query = supabaseAdmin
      .from('users')
      .select('id, email, full_name, roll_number, batch_year, department, is_email_verified, is_active, created_at');

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active);
    }

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,roll_number.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

/**
 * Approve club proposal
 */
exports.approveClubProposal = async (req, res) => {
  try {
    const { proposalId } = req.params;
    const { status, approval_notes, club_code } = req.body;

    // Get proposal
    const { data: proposal } = await supabaseAdmin
      .from('club_proposals')
      .select('*')
      .eq('id', proposalId)
      .single();

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Update proposal
    await supabaseAdmin
      .from('club_proposals')
      .update({
        status,
        approved_by: req.user.id,
        approval_notes
      })
      .eq('id', proposalId);

    // If approved, create club
    if (status === 'approved') {
      const { data: newClub } = await supabaseAdmin
        .from('clubs')
        .insert([{
          club_name: proposal.club_name,
          club_code: club_code || proposal.club_name.toUpperCase().replace(/\s/g, '_'),
          category: proposal.category,
          purpose: proposal.purpose,
          is_approved: true
        }])
        .select()
        .single();

      // Assign proposer as President
      const { data: presidentRole } = await supabaseAdmin
        .from('roles')
        .select('id')
        .eq('role_name', 'President')
        .single();

      await supabaseAdmin
        .from('club_members')
        .insert([{
          club_id: newClub.id,
          user_id: proposal.proposed_by,
          role_id: presidentRole.id,
          is_core_team: true,
          academic_year: new Date().getFullYear().toString()
        }]);

      // Assign mentor as faculty coordinator
      if (proposal.mentor_id) {
        await supabaseAdmin
          .from('faculty_coordinators')
          .insert([{
            club_id: newClub.id,
            user_id: proposal.mentor_id
          }]);
      }
    }

    res.json({
      success: true,
      message: `Club proposal ${status}`
    });
  } catch (error) {
    logger.error('Approve club proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve club proposal'
    });
  }
};

/**
 * Get pending proposals
 */
exports.getPendingProposals = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('club_proposals')
      .select(`
        *,
        proposed_by_user:users!club_proposals_proposed_by_fkey(full_name, email),
        mentor:users!club_proposals_mentor_id_fkey(full_name, email)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get pending proposals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch proposals'
    });
  }
};

/**
 * Get analytics dashboard data
 */
exports.getAnalytics = async (req, res) => {
  try {
    // Get overall statistics
    const { count: totalUsers } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: totalClubs } = await supabaseAdmin
      .from('clubs')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: totalEvents } = await supabaseAdmin
      .from('events')
      .select('*', { count: 'exact', head: true });

    const { count: upcomingEvents } = await supabaseAdmin
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('event_status', 'approved')
      .gte('start_time', new Date().toISOString());

    // Get event statistics
    const { data: eventStats } = await supabaseAdmin
      .from('event_statistics')
      .select('*')
      .order('start_time', { ascending: false })
      .limit(10);

    // Get club performance
    const { data: clubPerformance } = await supabaseAdmin
      .from('club_performance')
      .select('*')
      .order('total_events', { ascending: false })
      .limit(10);

    res.json({
      success: true,
      data: {
        overview: {
          total_users: totalUsers,
          total_clubs: totalClubs,
          total_events: totalEvents,
          upcoming_events: upcomingEvents
        },
        recent_events: eventStats,
        top_clubs: clubPerformance
      }
    });
  } catch (error) {
    logger.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
};
