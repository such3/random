import React from 'react';
import { Dialog, DialogContent, IconButton, Box } from '@mui/material';
import { CloseOutlined } from '@mui/icons-material';

const ImageModal = ({ open, onClose, imageSrc }) => {
    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="xl"
            PaperProps={{
                sx: { 
                    bgcolor: 'transparent', 
                    boxShadow: 'none',
                    overflow: 'hidden'
                }
            }}
        >
            <Box sx={{ position: 'relative' }}>
                <IconButton 
                    onClick={onClose}
                    sx={{ 
                        position: 'absolute', 
                        right: 8, 
                        top: 8, 
                        bgcolor: 'rgba(0,0,0,0.5)', 
                        color: 'white',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' }
                    }}
                >
                    <CloseOutlined />
                </IconButton>
                <img 
                    src={imageSrc} 
                    alt="Full screen evidence" 
                    style={{ 
                        maxWidth: '100vw', 
                        maxHeight: '90vh', 
                        objectFit: 'contain',
                        borderRadius: 8
                    }} 
                />
            </Box>
        </Dialog>
    );
};

export default ImageModal;
