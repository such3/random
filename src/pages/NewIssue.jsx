import React, { useState } from 'react';
import { axiosPrivate } from '../api/axiosConfig';
import {
    Box,
    Typography,
    Grid,
    Paper,
    TextField,
    Button,
    Stack,
    MenuItem,
    IconButton,
    CircularProgress,
    Divider,
    useTheme,
    InputAdornment
} from '@mui/material';
import {
    ArrowBackIosNewOutlined,
    CloudUploadOutlined,
    LocationOnOutlined,
    CategoryOutlined,
    SendOutlined,
    CancelOutlined,
    CollectionsOutlined
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const MotionPaper = motion.create(Paper);

const NewIssue = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [department, setDepartment] = useState('General');
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);

    const theme = useTheme();
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        setFiles([...files, ...Array.from(e.target.files)]);
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('location', location);
            formData.append('department', department);

            files.forEach(file => {
                formData.append('files', file);
            });

            await axiosPrivate.post('/issues', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            navigate('/');
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 900, mx: 'auto' }}>
            <Button
                startIcon={<ArrowBackIosNewOutlined sx={{ fontSize: 16 }} />}
                onClick={() => navigate(-1)}
                sx={{ mb: 4, color: 'text.secondary', fontWeight: 700 }}
            >
                Back to Workspace
            </Button>

            <MotionPaper
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                sx={{ p: 5, borderRadius: 4 }}
            >
                <Box sx={{ mb: 6 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
                        Report New Issue
                    </Typography>
                    <Typography color="text.secondary">
                        Identify and report campus issues with precision to ensure rapid resolution.
                    </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Stack spacing={4}>
                                <TextField
                                    fullWidth
                                    label="Issue Title"
                                    placeholder="Briefly state the problem"
                                    variant="outlined"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />

                                <TextField
                                    fullWidth
                                    label="Specific Location"
                                    placeholder="e.g., Block B, Room 204"
                                    variant="outlined"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    required
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LocationOnOutlined color="primary" />
                                            </InputAdornment>
                                        ),
                                    }}
                                />

                                <TextField
                                    fullWidth
                                    select
                                    label="Target Department"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <CategoryOutlined color="secondary" />
                                            </InputAdornment>
                                        ),
                                    }}
                                >
                                    {['General', 'Electrical', 'Plumbing', 'IT Services', 'Cleanliness'].map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Stack>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField
                                fullWidth
                                multiline
                                rows={8.4}
                                label="Comprehensive Description"
                                placeholder="Describe the issue in detail to assist our technical team..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 2, color: 'text.secondary' }}>
                                EVIDENCE & MEDIA ATTACHMENTS
                            </Typography>
                            <Box
                                onClick={() => document.getElementById('file-upload').click()}
                                sx={{
                                    p: 6,
                                    border: '2px dashed rgba(255,255,255,0.1)',
                                    borderRadius: 4,
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(37, 99, 235, 0.02)' }
                                }}
                            >
                                <input
                                    type="file"
                                    id="file-upload"
                                    multiple
                                    hidden
                                    onChange={handleFileChange}
                                    accept="image/*,video/*"
                                />
                                <CloudUploadOutlined sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>Upload Media Proof</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Click or drag and drop files (Images/Videos)
                                </Typography>
                            </Box>

                            {files.length > 0 && (
                                <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                    {files.map((file, i) => (
                                        <Chip
                                            key={i}
                                            label={file.name}
                                            onDelete={() => removeFile(i)}
                                            deleteIcon={<CancelOutlined />}
                                            sx={{ borderRadius: 2, fontWeight: 600 }}
                                        />
                                    ))}
                                </Box>
                            )}
                        </Grid>

                        <Grid size={12}>
                            <Divider sx={{ my: 2, opacity: 0.1 }} />
                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                type="submit"
                                disabled={loading}
                                endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendOutlined />}
                                sx={{ py: 2, fontSize: '1.1rem' }}
                            >
                                {loading ? 'Submitting Credentials...' : 'Finalize Report'}
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </MotionPaper>
        </Box>
    );
};

export default NewIssue;
