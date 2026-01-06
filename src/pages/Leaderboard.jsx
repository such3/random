import React, { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Container,
    Typography,
    Grid,
    Paper,
    Avatar,
    Stack,
    Divider,
    CircularProgress,
    useTheme,
    Button
} from '@mui/material';
import {
    EmojiEventsOutlined,
    MilitaryTechOutlined,
    TrendingUpOutlined,
    StarsOutlined,
    CampaignOutlined,
    WhatshotOutlined
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const MotionPaper = motion.create(Paper);

const Leaderboard = () => {
    const [tab, setTab] = useState(0);
    const [stats, setStats] = useState({ topSolvers: [], topReporters: [], mostUpvoted: [] });
    const [loading, setLoading] = useState(true);
    const theme = useTheme();

    const fetchLeaderboard = async () => {
        try {
            const res = await axiosPrivate.get('/issues/leaderboard');
            const data = res.data.data;
            setStats({
                topSolvers: data.topSolvers || [],
                topReporters: data.topReporters || [],
                mostUpvoted: data.mostUpvoted || []
            });
        } catch (error) {
            console.error("Leaderboard fetch failed:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const activeData = tab === 0 ? stats.topSolvers : tab === 1 ? stats.topReporters : stats.mostUpvoted;
    const topThree = activeData.slice(0, 3);
    const others = activeData.slice(3, 10);

    const getTabContent = () => {
        if (loading) return null;
        if (activeData.length === 0) return (
            <Box sx={{ textAlign: 'center', py: 10 }}>
                <Typography color="text.secondary">No data available for this category yet.</Typography>
            </Box>
        );

        return (
            <AnimatePresence mode="wait">
                <motion.div
                    key={tab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    <Grid container spacing={3} alignItems="flex-end" sx={{ mb: 10 }}>
                        {/* Second Place */}
                        {topThree[1] && (
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <MilitaryTechOutlined sx={{ color: 'silver', fontSize: 40, mb: 1 }} />
                                    <Avatar src={topThree[1].avatar} sx={{ width: 80, height: 80, mb: 2, border: '4px solid silver', bgcolor: 'background.paper', color: 'text.primary', fontWeight: 800, fontSize: '1.5rem' }}>
                                        {topThree[1].name?.charAt(0) || topThree[1].title?.charAt(0)}
                                    </Avatar>
                                    <Paper sx={{ p: 4, textAlign: 'center', width: '100%', borderRadius: 4, height: 160, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, noWrap: true }}>{topThree[1].name || topThree[1].title}</Typography>
                                        <Typography variant="h4" sx={{ fontWeight: 900, color: 'silver' }}>#2</Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontWeight: 700 }}>{topThree[1].count || topThree[1].upvotes} {tab === 2 ? 'UPVOTES' : 'CONTRIBUTIONS'}</Typography>
                                    </Paper>
                                </Box>
                            </Grid>
                        )}

                        {/* First Place */}
                        {topThree[0] && (
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transform: 'scale(1.1)' }}>
                                    <EmojiEventsOutlined sx={{ color: 'warning.main', fontSize: 56, mb: 1 }} />
                                    <Avatar src={topThree[0].avatar} sx={{ width: 100, height: 100, mb: 2, border: `4px solid ${theme.palette.warning.main}`, bgcolor: 'background.paper', color: 'text.primary', fontWeight: 800, fontSize: '2rem', boxShadow: '0 0 20px rgba(245, 158, 11, 0.2)' }}>
                                        {topThree[0].name?.charAt(0) || topThree[0].title?.charAt(0)}
                                    </Avatar>
                                    <Paper sx={{ p: 4, textAlign: 'center', width: '100%', borderRadius: 4, height: 200, display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: 'rgba(245, 158, 11, 0.05)', border: `1px solid ${theme.palette.warning.main}44` }}>
                                        <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5, noWrap: true }}>{topThree[0].name || topThree[0].title}</Typography>
                                        <Typography variant="h3" sx={{ fontWeight: 900, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>#1</Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontWeight: 700 }}>{topThree[0].count || topThree[0].upvotes} {tab === 2 ? 'UPVOTES' : 'CONTRIBUTIONS'}</Typography>
                                    </Paper>
                                </Box>
                            </Grid>
                        )}

                        {/* Third Place */}
                        {topThree[2] && (
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <StarsOutlined sx={{ color: '#cd7f32', fontSize: 40, mb: 1 }} />
                                    <Avatar src={topThree[2].avatar} sx={{ width: 80, height: 80, mb: 2, border: '4px solid #cd7f32', bgcolor: 'background.paper', color: 'text.primary', fontWeight: 800, fontSize: '1.5rem' }}>
                                        {topThree[2].name?.charAt(0) || topThree[2].title?.charAt(0)}
                                    </Avatar>
                                    <Paper sx={{ p: 4, textAlign: 'center', width: '100%', borderRadius: 4, height: 140, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, noWrap: true }}>{topThree[2].name || topThree[2].title}</Typography>
                                        <Typography variant="h4" sx={{ fontWeight: 900, color: '#cd7f32' }}>#3</Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontWeight: 700 }}>{topThree[2].count || topThree[2].upvotes} {tab === 2 ? 'UPVOTES' : 'CONTRIBUTIONS'}</Typography>
                                    </Paper>
                                </Box>
                            </Grid>
                        )}
                    </Grid>

                    {others.length > 0 && (
                        <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
                            <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.02)', display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="overline" sx={{ fontWeight: 900, ml: 2 }}>RANKING</Typography>
                                <Typography variant="overline" sx={{ fontWeight: 900, mr: 2 }}>{tab === 2 ? 'VOTES' : 'RECORDS'}</Typography>
                            </Box>
                            <Divider sx={{ opacity: 0.1 }} />
                            <Stack>
                                {others.map((item, i) => (
                                    <Box key={item._id} sx={{ p: 2.5, display: 'flex', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', '&:last-child': { borderBottom: 'none' }, '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                                        <Typography variant="body2" sx={{ width: 40, fontWeight: 800, color: 'text.secondary' }}>#{i + 4}</Typography>
                                        <Avatar src={item.avatar} sx={{ width: 40, height: 40, mr: 2, bgcolor: 'primary.dark', fontSize: '0.9rem', fontWeight: 700 }}>
                                            {item.name?.charAt(0) || item.title?.charAt(0)}
                                        </Avatar>
                                        <Typography variant="body1" sx={{ flex: 1, fontWeight: 700 }}>{item.name || item.title}</Typography>
                                        <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'primary.main' }}>
                                            <TrendingUpOutlined sx={{ fontSize: 18 }} />
                                            <Typography variant="body2" sx={{ fontWeight: 800 }}>{item.count || item.upvotes}</Typography>
                                        </Stack>
                                    </Box>
                                ))}
                            </Stack>
                        </Paper>
                    )}
                </motion.div>
            </AnimatePresence>
        );
    };

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
        </Box>
    );

    return (
        <Container maxWidth="md">
            <Box sx={{ textAlign: 'center', mb: 6 }}>
                <EmojiEventsOutlined sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />
                <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>
                    Campus Hall of Fame
                </Typography>
                <Typography color="text.secondary" variant="h6" sx={{ fontWeight: 400 }}>
                    Recognizing excellence in campus resolution and civic responsibility.
                </Typography>
            </Box>

            <Box sx={{ mb: 6, display: 'flex', justifyContent: 'center' }}>
                <Paper sx={{ borderRadius: 3, p: 0.5, bgcolor: 'background.paper', display: 'inline-flex' }}>
                    {[
                        { label: 'Top Solvers', icon: <StarsOutlined /> },
                        { label: 'Reporters', icon: <CampaignOutlined /> },
                        { label: 'Trending', icon: <WhatshotOutlined /> }
                    ].map((t, i) => (
                        <Button
                            key={i}
                            variant={tab === i ? 'contained' : 'text'}
                            startIcon={t.icon}
                            onClick={() => setTab(i)}
                            sx={{
                                borderRadius: 2.5,
                                px: 3,
                                py: 1,
                                fontWeight: 700,
                                color: tab === i ? 'white' : 'text.secondary',
                                boxShadow: tab === i ? theme.shadows[4] : 'none'
                            }}
                        >
                            {t.label}
                        </Button>
                    ))}
                </Paper>
            </Box>

            {getTabContent()}
        </Container>
    );
};

export default Leaderboard;
