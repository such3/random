import React, { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Grid,
    Typography,
    Paper,
    Stack,
    useTheme,
    Avatar,
    IconButton,
    Button,
    LinearProgress,
    Divider
} from '@mui/material';
import {
    CheckCircleOutlined,
    ErrorOutline,
    QueryBuilderOutlined,
    TrendingUpOutlined,
    ChevronRightOutlined,
    CalendarMonthOutlined,
    RefreshOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

const MotionPaper = motion.create(Paper);

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentLogs, setRecentLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const theme = useTheme();

    const fetchStats = async () => {
        try {
            setLoading(true);
            const user = JSON.parse(localStorage.getItem('user'));
            const deptParams = user?.role === 'dept' ? `?dept=${user.deptUnder}` : '';

            const res = await axiosPrivate.get(`/issues${deptParams}`);
            const issues = res.data.data.issues;

            const total = issues.length;
            const resolved = issues.filter(i => ['resolved', 'completed'].includes(i.status?.toLowerCase())).length;
            const pending = issues.filter(i => ['pending', 'not started'].includes(i.status?.toLowerCase())).length;

            setStats({
                total,
                resolved,
                pending,
                rate: total > 0 ? ((resolved / total) * 100).toFixed(1) : 0
            });

            // Fetch recent feedback as logs
            const feedbackRes = await axiosPrivate.get(`/issues/feedback/all${deptParams}`);
            setRecentLogs(feedbackRes.data.data.slice(0, 4));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = () => {
        if (!stats.issues) return;
        
        const headers = ["ID", "Title", "Status", "Department", "Priority", "Created At"];
        const rows = stats.issues.map(i => [
            i._id,
            `"${i.title.replace(/"/g, '""')}"`, // Escape quotes
            i.status,
            i.department,
            i.priority,
            new Date(i.createdAt).toISOString()
        ]);

        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n" 
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "fixup_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const chartData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Monthly Issues',
            data: [12, 19, 3, 15, 8, 12],
            borderColor: theme.palette.primary.main,
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: theme.palette.primary.main,
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#112240',
                titleColor: '#f8fafc',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
            }
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: theme.palette.text.secondary } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: theme.palette.text.secondary } }
        }
    };

    if (loading) return (
        <Box sx={{ width: '100%', mt: 4 }}>
            <LinearProgress sx={{ borderRadius: 2 }} />
        </Box>
    );

    return (
        <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
            <Box sx={{ mb: 6 }}>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
                    Admin Command Center
                </Typography>
                <Typography color="text.secondary">
                    Real-time oversight of campus logistics and security issues.
                </Typography>
            </Box>

            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                    startIcon={<RefreshOutlined />}
                    variant="outlined"
                    size="small"
                    onClick={fetchStats}
                    sx={{ borderRadius: 2 }}
                >
                    Refresh Metrics
                </Button>
            </Box>

            <Grid container spacing={3} sx={{ mb: 6 }}>
                {[
                    { label: 'Total Issues', value: stats.total, icon: <ErrorOutline />, color: theme.palette.primary.main, bg: 'rgba(37, 99, 235, 0.1)' },
                    { label: 'Resolved', value: stats.resolved, icon: <CheckCircleOutlined />, color: theme.palette.success.main, bg: 'rgba(16, 185, 129, 0.1)' },
                    { label: 'Efficiency', value: `${stats.rate}%`, icon: <TrendingUpOutlined />, color: theme.palette.secondary.main, bg: 'rgba(14, 165, 233, 0.1)' }
                ].map((item, i) => (
                    <Grid key={i} size={{ xs: 12, sm: 4 }}>
                        <MotionPaper
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            sx={{ p: 4, borderRadius: 4, position: 'relative', overflow: 'hidden' }}
                        >
                            <Box sx={{ position: 'relative', zIndex: 1 }}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                                    <Avatar sx={{ bgcolor: item.bg, color: item.color, width: 56, height: 56 }}>
                                        {item.icon}
                                    </Avatar>
                                    <TrendingUpOutlined sx={{ color: 'success.main', fontSize: 20 }} />
                                </Stack>
                                <Typography color="text.secondary" variant="overline" sx={{ fontWeight: 700, letterSpacing: 1 }}>
                                    {item.label}
                                </Typography>
                                <Typography variant="h3" sx={{ fontWeight: 800 }}>
                                    {item.value}
                                </Typography>
                            </Box>
                        </MotionPaper>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Paper sx={{ p: 4, borderRadius: 4, height: '100%' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
                            <Box>
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>Issue Dynamics</Typography>
                                <Typography variant="caption" color="text.secondary">Frequency analysis for the current semester</Typography>
                            </Box>
                            <Button size="small" variant="outlined" startIcon={<CalendarMonthOutlined />} sx={{ borderRadius: 2 }}>
                                Last 6 Months
                            </Button>
                        </Stack>
                        <Box sx={{ height: 350 }}>
                            <Line data={chartData} options={chartOptions} />
                        </Box>
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper sx={{ p: 4, borderRadius: 4, height: '100%' }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Recent Logs</Typography>
                        <Stack spacing={2}>
                            {recentLogs.length > 0 ? recentLogs.map((log, i) => (
                                <Box
                                    key={i}
                                    sx={{
                                        p: 2,
                                        borderRadius: 3,
                                        bgcolor: 'rgba(255,255,255,0.02)',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        '&:hover': { bgcolor: 'rgba(255,255,255,0.05)', borderColor: 'primary.main' }
                                    }}
                                >
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Avatar sx={{ width: 32, height: 32, fontSize: 14, fontWeight: 700, bgcolor: 'primary.dark' }}>
                                                {log.issueUploader?.fullName?.charAt(0) || 'U'}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 600, noWrap: true }}>
                                                    {log.title}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Feedback from {log.issueUploader?.fullName}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                        <ChevronRightOutlined sx={{ fontSize: 18, color: 'text.secondary' }} />
                                    </Stack>
                                </Box>
                            )) : (
                                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                                    No recent logs found.
                                </Typography>
                            )}
                        </Stack>
                        <Button fullWidth sx={{ mt: 4, color: 'primary.light', fontWeight: 600 }}>
                            View System Audit Trail
                        </Button>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AdminDashboard;
