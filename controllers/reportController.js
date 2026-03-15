const pool = require('../config/database');

const ReportController = {
    async getDashboard(req, res) {
        try {
            // Total clients
            const clientsResult = await pool.query('SELECT COUNT(*) as total FROM clients');
            
            // Active bookings
            const bookingsResult = await pool.query(
                "SELECT COUNT(*) as total FROM bookings WHERE status IN ('pending', 'confirmed', 'checked_in')"
            );
            
            // Room statistics
            const roomsResult = await pool.query(
                `SELECT status, COUNT(*) as count FROM rooms GROUP BY status`
            );
            
            // Today's arrivals
            const arrivalsResult = await pool.query(
                `SELECT COUNT(*) as total FROM bookings 
                 WHERE check_in_date = CURRENT_DATE AND status IN ('confirmed', 'pending')`
            );
            
            // Today's departures
            const departuresResult = await pool.query(
                `SELECT COUNT(*) as total FROM bookings 
                 WHERE check_out_date = CURRENT_DATE AND status = 'checked_in'`
            );
            
            // Revenue this month
            const revenueResult = await pool.query(
                `SELECT COALESCE(SUM(total_price), 0) as total FROM bookings 
                 WHERE EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE)
                 AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)
                 AND status NOT IN ('cancelled')`
            );

            res.json({
                totalClients: parseInt(clientsResult.rows[0].total),
                activeBookings: parseInt(bookingsResult.rows[0].total),
                roomStats: roomsResult.rows,
                todayArrivals: parseInt(arrivalsResult.rows[0].total),
                todayDepartures: parseInt(departuresResult.rows[0].total),
                monthlyRevenue: parseFloat(revenueResult.rows[0].total)
            });
        } catch (error) {
            console.error('Error fetching dashboard:', error);
            res.status(500).json({ error: 'Failed to fetch dashboard data' });
        }
    },

    async getOccupancyReport(req, res) {
        try {
            const { start, end } = req.query;
            
            const result = await pool.query(
                `SELECT 
                    DATE(check_in_date) as date,
                    COUNT(*) as bookings,
                    SUM(total_price) as revenue
                 FROM bookings
                 WHERE check_in_date BETWEEN $1 AND $2
                 AND status NOT IN ('cancelled')
                 GROUP BY DATE(check_in_date)
                 ORDER BY date`,
                [start, end]
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Error fetching occupancy report:', error);
            res.status(500).json({ error: 'Failed to fetch report' });
        }
    },

    async getRevenueReport(req, res) {
        try {
            const { period } = req.query; // daily, weekly, monthly
            
            let groupBy, dateFormat;
            switch (period) {
                case 'daily':
                    groupBy = 'DATE(created_at)';
                    dateFormat = 'YYYY-MM-DD';
                    break;
                case 'weekly':
                    groupBy = "DATE_TRUNC('week', created_at)";
                    dateFormat = 'YYYY-WW';
                    break;
                case 'monthly':
                default:
                    groupBy = "DATE_TRUNC('month', created_at)";
                    dateFormat = 'YYYY-MM';
            }
            
            const result = await pool.query(
                `SELECT 
                    TO_CHAR(${groupBy}, '${dateFormat}') as period,
                    COUNT(*) as bookings,
                    SUM(total_price) as revenue
                 FROM bookings
                 WHERE status NOT IN ('cancelled')
                 AND created_at >= CURRENT_DATE - INTERVAL '12 months'
                 GROUP BY ${groupBy}
                 ORDER BY ${groupBy}`
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Error fetching revenue report:', error);
            res.status(500).json({ error: 'Failed to fetch report' });
        }
    },

    async getServicesReport(req, res) {
        try {
            const result = await pool.query(
                `SELECT 
                    s.name,
                    s.category,
                    COUNT(bs.id) as total_orders,
                    SUM(bs.quantity) as total_quantity,
                    SUM(bs.price * bs.quantity) as total_revenue
                 FROM services s
                 LEFT JOIN booking_services bs ON s.id = bs.service_id
                 GROUP BY s.id, s.name, s.category
                 ORDER BY total_orders DESC`
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Error fetching services report:', error);
            res.status(500).json({ error: 'Failed to fetch report' });
        }
    },

    async getClientReport(req, res) {
        try {
            const result = await pool.query(
                `SELECT 
                    c.id,
                    c.last_name,
                    c.first_name,
                    COUNT(b.id) as total_bookings,
                    SUM(b.total_price) as total_spent,
                    MAX(b.check_out_date) as last_visit
                 FROM clients c
                 LEFT JOIN bookings b ON c.id = b.client_id AND b.status NOT IN ('cancelled')
                 GROUP BY c.id, c.last_name, c.first_name
                 ORDER BY total_spent DESC NULLS LAST
                 LIMIT 50`
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Error fetching client report:', error);
            res.status(500).json({ error: 'Failed to fetch report' });
        }
    }
};

module.exports = ReportController;
