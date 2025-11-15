const { supabaseAdmin } = require('../config/database');
const logger = require('../config/logger');

/**
 * Create transaction
 */
exports.createTransaction = async (req, res) => {
  try {
    const {
      club_id,
      event_id,
      transaction_type,
      category,
      amount,
      description,
      transaction_date,
      academic_year
    } = req.body;

    const { data: transaction, error } = await supabaseAdmin
      .from('transactions')
      .insert([{
        club_id,
        event_id,
        transaction_type,
        category,
        amount,
        description,
        transaction_date,
        academic_year: academic_year || new Date().getFullYear().toString(),
        created_by: req.user.id,
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction
    });
  } catch (error) {
    logger.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create transaction'
    });
  }
};

/**
 * Approve/Reject transaction
 */
exports.approveTransaction = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { status } = req.body; // approved/rejected

    const { data, error } = await supabaseAdmin
      .from('transactions')
      .update({
        status,
        approved_by: req.user.id,
        approved_at: new Date().toISOString()
      })
      .eq('id', transactionId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      message: `Transaction ${status}`,
      data
    });
  } catch (error) {
    logger.error('Approve transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve transaction'
    });
  }
};

/**
 * Get club transactions
 */
exports.getClubTransactions = async (req, res) => {
  try {
    const { clubId } = req.params;
    const { status, transaction_type, academic_year } = req.query;

    let query = supabaseAdmin
      .from('transactions')
      .select(`
        *,
        events(event_name),
        created_by_user:users!transactions_created_by_fkey(full_name)
      `)
      .eq('club_id', clubId);

    if (status) query = query.eq('status', status);
    if (transaction_type) query = query.eq('transaction_type', transaction_type);
    if (academic_year) query = query.eq('academic_year', academic_year);

    query = query.order('transaction_date', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    logger.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions'
    });
  }
};

/**
 * Get club budget summary
 */
exports.getClubBudget = async (req, res) => {
  try {
    const { clubId } = req.params;
    const { academic_year } = req.query;

    const { data: budget, error } = await supabaseAdmin
      .from('club_budgets')
      .select('*')
      .eq('club_id', clubId)
      .eq('academic_year', academic_year || new Date().getFullYear().toString())
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    res.json({
      success: true,
      data: budget || {
        club_id: clubId,
        academic_year: academic_year || new Date().getFullYear().toString(),
        allocated_budget: 0,
        current_balance: 0,
        total_income: 0,
        total_expense: 0
      }
    });
  } catch (error) {
    logger.error('Get club budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch club budget'
    });
  }
};
