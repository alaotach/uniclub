const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Get user leaderboard
 */
exports.getUserLeaderboard = async (req, res) => {
  try {
    const { club_id, limit = 50 } = req.query;

    let query = supabaseAdmin
      .from('user_leaderboard')
      .select('*')
      .limit(parseInt(limit));

    if (club_id) {
      // Custom query for club-specific leaderboard
      query = supabaseAdmin
        .from('user_points')
        .select('user_id, users(full_name, roll_number, profile_photo_url)')
        .eq('club_id', club_id)
        .group('user_id');
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard'
    });
  }
};

/**
 * Get user points breakdown
 */
exports.getUserPoints = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;

    const { data: points, error } = await supabaseAdmin
      .from('user_points')
      .select(`
        *,
        clubs(club_name, logo_url)
      `)
      .eq('user_id', userId)
      .order('earned_at', { ascending: false });

    if (error) throw error;

    // Calculate total and breakdown
    const totalPoints = points.reduce((sum, p) => sum + p.points, 0);
    const breakdown = points.reduce((acc, p) => {
      acc[p.activity_type] = (acc[p.activity_type] || 0) + p.points;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        total_points: totalPoints,
        breakdown,
        history: points
      }
    });
  } catch (error) {
    logger.error('Get user points error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user points'
    });
  }
};

/**
 * Get club leaderboard
 */
exports.getClubLeaderboard = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('club_performance')
      .select('*')
      .order('total_events', { ascending: false })
      .limit(20);

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get club leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch club leaderboard'
    });
  }
};
