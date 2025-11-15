const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Create announcement
 */
exports.createAnnouncement = async (req, res) => {
  try {
    const {
      club_id,
      title,
      content,
      announcement_type,
      target_audience,
      is_pinned,
      expires_at
    } = req.body;

    const { data: announcement, error } = await supabaseAdmin
      .from('announcements')
      .insert([{
        club_id,
        title,
        content,
        announcement_type,
        target_audience,
        is_pinned,
        expires_at,
        posted_by: req.user.id
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: announcement
    });
  } catch (error) {
    logger.error('Create announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create announcement'
    });
  }
};

/**
 * Get announcements
 */
exports.getAnnouncements = async (req, res) => {
  try {
    const { club_id, announcement_type } = req.query;

    let query = supabaseAdmin
      .from('announcements')
      .select(`
        *,
        clubs(club_name, logo_url),
        posted_by_user:users!announcements_posted_by_fkey(full_name, profile_photo_url),
        announcement_attachments(*)
      `)
      .or(`expires_at.is.null,expires_at.gte.${new Date().toISOString()}`);

    if (club_id) query = query.eq('club_id', club_id);
    if (announcement_type) query = query.eq('announcement_type', announcement_type);

    query = query.order('is_pinned', { ascending: false })
                 .order('posted_at', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements'
    });
  }
};

/**
 * Get announcement by ID
 */
exports.getAnnouncementById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: announcement, error } = await supabaseAdmin
      .from('announcements')
      .select(`
        *,
        clubs(club_name, logo_url),
        posted_by_user:users!announcements_posted_by_fkey(full_name, profile_photo_url),
        announcement_attachments(*)
      `)
      .eq('id', id)
      .single();

    if (error || !announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    logger.error('Get announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcement'
    });
  }
};

/**
 * Delete announcement
 */
exports.deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    await supabaseAdmin
      .from('announcements')
      .delete()
      .eq('id', id)
      .eq('posted_by', req.user.id);

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    logger.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete announcement'
    });
  }
};
