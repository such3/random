import React, { useEffect, useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Chip,
    IconButton,
    Button,
    Stack,
    Skeleton,
    useTheme,
    Avatar,
    CardActionArea,
    Tooltip,
    Divider
} from '@mui/material';
import {
    LocationOnOutlined,
    ChatBubbleOutline,
    FilterListOutlined,
    AddOutlined,
    AccessTimeOutlined,
    FiberManualRecord,
    ThumbUpOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const MotionCard = motion.create(Card);

const Feed = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const theme = useTheme();

    const fetchIssues = async () => {
        try {
            const response = await axiosPrivate.get('/issues');
            setIssues(response.data.data.issues);
        } catch (error) {
            console.error("Failed to fetch issues", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpvote = async (e, issueId) => {
        e.stopPropagation();
        try {
            await axiosPrivate.post(`/issues/${issueId}/upvote`);
            fetchIssues(); // Refresh to get new counts
        } catch (error) {
            console.error("Failed to upvote", error);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    const getStatusConfig = (status) => {
        switch (status?.toLowerCase()) {
            case 'resolved':
                return { label: 'Resolved', color: 'success', icon: <FiberManualRecord sx={{ fontSize: 10, mr: 0.5 }} /> };
            case 'in-progress':
                return { label: 'In Progress', color: 'primary', icon: <FiberManualRecord sx={{ fontSize: 10, mr: 0.5 }} /> };
            default:
                return { label: 'Pending', color: 'warning', icon: <FiberManualRecord sx={{ fontSize: 10, mr: 0.5 }} /> };
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 6, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                        Community Feed
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Recent issues and updates around the campus
                    </Typography>
                </Box>
                <Stack direction="row" spacing={2}>
                    <Button
                        variant="outlined"
                        startIcon={<FilterListOutlined />}
                        sx={{ borderColor: 'rgba(255,255,255,0.1)', color: 'text.primary' }}
                    >
                        Filter
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddOutlined />}
                        onClick={() => navigate('/report')}
                    >
                        Report Issue
                    </Button>
                </Stack>
            </Box>

            {loading ? (
                <Grid container spacing={3}>
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <Grid key={i} size={{ xs: 12, sm: 6, lg: 4 }}>
                            <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 4 }} />
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Grid container spacing={3}>
                    {issues.map((issue, index) => {
                        const status = getStatusConfig(issue.status);
                        return (
                            <Grid key={issue._id} size={{ xs: 12, sm: 6, lg: 4 }}>
                                <MotionCard
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            boxShadow: '0 12px 24px rgba(0,0,0,0.3)',
                                            borderColor: 'primary.main'
                                        }
                                    }}
                                >
                                    <CardActionArea onClick={() => navigate(`/issue/${issue._id}`)} sx={{ flexGrow: 1, p: 0.5 }}>
                                        <CardContent sx={{ pb: 1 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                <Chip
                                                    size="small"
                                                    label={status.label}
                                                    color={status.color}
                                                    icon={status.icon}
                                                    sx={{ fontWeight: 700, px: 0.5, height: 24, '& .MuiChip-label': { px: 1 } }}
                                                />
                                                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary' }}>
                                                    <AccessTimeOutlined sx={{ fontSize: 14 }} />
                                                    <Typography variant="caption" sx={{ fontWeight: 500 }}>
                                                        {new Date(issue.createdAt).toLocaleDateString()}
                                                    </Typography>
                                                </Stack>
                                            </Box>

                                            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {issue.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', mb: 3 }}>
                                                {issue.description}
                                            </Typography>

                                            <Divider sx={{ mb: 2, opacity: 0.1 }} />

                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                                                <LocationOnOutlined color="primary" sx={{ fontSize: 18, mr: 1 }} />
                                                <Typography variant="body2" color="text.secondary" noWrap>
                                                    {issue.location}
                                                </Typography>
                                            </Box>

                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Stack direction="row" spacing={2} alignItems="center">
                                                    <Stack direction="row" spacing={0.5} alignItems="center"
                                                        onClick={(e) => handleUpvote(e, issue._id)}
                                                        sx={{
                                                            cursor: 'pointer',
                                                            color: issue.voteState?.upvoted ? 'primary.main' : 'text.secondary',
                                                            '&:hover': { color: 'primary.light' }
                                                        }}
                                                    >
                                                        <ThumbUpOutlined sx={{ fontSize: 18 }} />
                                                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                                            {issue.voteCounts?.upvotes || 0}
                                                        </Typography>
                                                    </Stack>
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <ChatBubbleOutline sx={{ fontSize: 18, color: 'text.secondary' }} />
                                                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                                                            {issue.commentCount || 0}
                                                        </Typography>
                                                    </Stack>
                                                </Stack>
                                                <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                                    View Details
                                                </Typography>
                                            </Box>
                                        </CardContent>
                                    </CardActionArea>
                                </MotionCard>
                            </Grid>
                        );
                    })}
                </Grid>
            )}
        </Box>
    );
};

export default Feed;
