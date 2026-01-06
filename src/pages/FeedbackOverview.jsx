import React, { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Typography,
    Paper,
    Stack,
    Avatar,
    Rating,
    Divider,
    IconButton,
    Tooltip,
    TextField,
    InputAdornment,
    CircularProgress,
    Chip
} from '@mui/material';
import {
    SearchOutlined,
    FeedbackOutlined,
    ArrowForwardOutlined,
    AccessTimeOutlined,
    FilterListOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const MotionPaper = motion.create(Paper);

const FeedbackOverview = () => {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    const fetchAllFeedback = async () => {
        try {
            setLoading(true);
            const res = await axiosPrivate.get('/issues/feedback/all');
            setFeedbacks(res.data.data || []);
        } catch (error) {
            console.error("Failed to fetch feedback", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllFeedback();
    }, []);

    const filteredFeedback = feedbacks.filter(f =>
        f.comment?.toLowerCase().includes(search.toLowerCase()) ||
        f.issue?.title?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
            <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                        Community Feedback
                    </Typography>
                    <Typography color="text.secondary">
                        Comprehensive overview of user sentiment and issue-specific input.
                    </Typography>
                </Box>
                <Chip icon={<FilterListOutlined />} label="All Sentiments" variant="outlined" sx={{ fontWeight: 700 }} />
            </Box>

            <Paper sx={{ mb: 4, p: 1, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <TextField
                    fullWidth
                    placeholder="Search by comment or issue title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    variant="standard"
                    InputProps={{
                        disableUnderline: true,
                        startAdornment: (
                            <InputAdornment position="start" sx={{ ml: 2 }}>
                                <SearchOutlined color="action" />
                            </InputAdornment>
                        ),
                        sx: { py: 1.5, px: 1, fontSize: '0.95rem' }
                    }}
                />
            </Paper>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Stack spacing={3}>
                    {filteredFeedback.length === 0 ? (
                        <Paper sx={{ p: 8, textAlign: 'center', borderRadius: 4 }}>
                            <FeedbackOutlined sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                            <Typography color="text.secondary">No feedback records found matching your search.</Typography>
                        </Paper>
                    ) : (
                        filteredFeedback.map((f, index) => (
                            <MotionPaper
                                key={f._id || index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                sx={{
                                    p: 4,
                                    borderRadius: 4,
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.01)', borderColor: 'primary.main' }
                                }}
                            >
                                <Grid container spacing={3} alignItems="center">
                                    <Grid size={{ xs: 12, md: 8 }}>
                                        <Stack direction="row" spacing={3} alignItems="flex-start">
                                            <Avatar sx={{ bgcolor: 'secondary.dark', width: 48, height: 48 }}>
                                                {f.user?.fullName?.charAt(0) || 'U'}
                                            </Avatar>
                                            <Box>
                                                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{f.user?.fullName || 'Anonymous'}</Typography>
                                                    <Rating value={f.rating} readOnly size="small" />
                                                </Stack>
                                                <Typography variant="body1" sx={{ mb: 2, fontStyle: f.comment ? 'normal' : 'italic', color: f.comment ? 'text.primary' : 'text.disabled' }}>
                                                    {f.comment || "No written remarks provided."}
                                                </Typography>
                                                <Stack direction="row" spacing={2} sx={{ color: 'text.secondary' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <AccessTimeOutlined sx={{ fontSize: 14 }} />
                                                        <Typography variant="caption">{formatDistanceToNow(new Date(f.date), { addSuffix: true })}</Typography>
                                                    </Box>
                                                    <Divider orientation="vertical" flexItem sx={{ height: 12, my: 'auto' }} />
                                                    <Typography variant="caption" sx={{ fontWeight: 700 }}>{f.user?.role?.toUpperCase()}</Typography>
                                                </Stack>
                                            </Box>
                                        </Stack>
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: 'right' }}>
                                        <Paper
                                            onClick={() => navigate(`/issue/${f.issue?._id}`)}
                                            sx={{
                                                p: 2,
                                                borderRadius: 3,
                                                bgcolor: 'background.default',
                                                textAlign: 'left',
                                                cursor: 'pointer',
                                                '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' }
                                            }}
                                        >
                                            <Typography variant="caption" color="primary" sx={{ fontWeight: 800, letterSpacing: 1, display: 'block', mb: 0.5 }}>RELATED ISSUE</Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, noWrap: true }}>{f.issue?.title || 'Unknown Issue'}</Typography>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Typography variant="caption" color="text.secondary">View Details</Typography>
                                                <ArrowForwardOutlined sx={{ fontSize: 12, color: 'text.secondary' }} />
                                            </Stack>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </MotionPaper>
                        ))
                    )}
                </Stack>
            )}
        </Box>
    );
};

export default FeedbackOverview;
