import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Avatar,
  Typography,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Timeline as TimelineIcon,
} from '@mui/icons-material';

// Markdown parsing utility
const parseMarkdown = (text) => {
  if (!text) return text;

  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code style="background-color: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 0.9em;">$1</code>')
    .replace(/\n/g, '<br>');
};

// Component to render markdown text
const MarkdownText = ({ children, ...props }) => {
  const parsedContent = parseMarkdown(children);

  return (
    <Typography
      {...props}
      dangerouslySetInnerHTML={{ __html: parsedContent }}
      sx={{
        ...props.sx,
        '& strong': { fontWeight: 'bold' },
        '& em': { fontStyle: 'italic' },
        '& code': {
          backgroundColor: '#f3f4f6',
          padding: '2px 6px',
          borderRadius: '4px',
          fontFamily: 'monospace',
          fontSize: '0.9em'
        }
      }}
    />
  );
};

export const renderMessage = (message, currentAgent) => {
  const displayContent =
    message.role === 'assistant'
      ? (message.metadata?.processedResponse || message.content)
      : message.content;

  return (
    <Box
      key={message.id}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        mb: 4,
        justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
      }}
    >
      {/* Assistant Avatar */}
      {message.role === 'assistant' && (
        <Avatar 
          sx={{ 
            width: 32, 
            height: 32, 
            bgcolor: `${currentAgent?.color}.main`,
            mr: 2,
            mt: 0.5,
            flexShrink: 0
          }}
        >
          {currentAgent?.icon}
        </Avatar>
      )}

      {/* Message Content */}
      <Box sx={{ 
        maxWidth: message.role === 'user' ? '80%' : 'calc(100% - 48px)',
        width: '100%'
      }}>
        {/* Message Header for Assistant */}
        {message.role === 'assistant' && (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            mb: 1,
            gap: 1
          }}>
            <Typography variant="subtitle2" fontWeight="600" color="text.primary">
              {currentAgent?.name}
            </Typography>
            
            {message.metadata?.confidence && (
              <Chip
                label={`${message.metadata.confidence} confidence`}
                size="small"
                variant="outlined"
                color={message.metadata.confidence === 'high' ? 'success' : 'warning'}
                sx={{ 
                  height: 20,
                  fontSize: '0.7rem',
                  '& .MuiChip-label': {
                    px: 1
                  }
                }}
              />
            )}

            {message.metadata?.thinkingProcessId && (
              <Tooltip title="View AI thinking process">
                <IconButton
                  size="small"
                  onClick={() => window.open(`/thinking-process/${message.metadata?.thinkingProcessId}`, '_blank')}
                  sx={{
                    width: 20,
                    height: 20,
                    color: 'text.secondary',
                    '&:hover': { 
                      bgcolor: 'grey.100',
                      color: 'primary.main'
                    }
                  }}
                >
                  <TimelineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        )}

        {/* Message Bubble */}
        <Box
          sx={{
            bgcolor: message.role === 'user' 
              ? `${currentAgent?.color}.main`
              : message.isError 
                ? '#fee2e2'
                : 'white',
            color: message.role === 'user' 
              ? 'white' 
              : message.isError 
                ? '#dc2626'
                : 'text.primary',
            borderRadius: message.role === 'user' ? '20px 20px 4px 20px' : '4px 20px 20px 20px',
            p: 3,
            border: message.role === 'assistant' ? '1px solid #e5e7eb' : 'none',
            boxShadow: message.role === 'user' 
              ? '0 2px 8px rgba(0,0,0,0.1)'
              : '0 1px 3px rgba(0,0,0,0.05)',
            position: 'relative',
            '&::before': message.role === 'user' ? {
              content: '""',
              position: 'absolute',
              right: -8,
              bottom: 8,
              width: 0,
              height: 0,
              borderLeft: '8px solid',
              borderLeftColor: `${currentAgent?.color}.main`,
              borderTop: '8px solid transparent',
              borderBottom: '8px solid transparent'
            } : {
              content: '""',
              position: 'absolute',
              left: -8,
              top: 8,
              width: 0,
              height: 0,
              borderRight: '8px solid #e5e7eb',
              borderTop: '8px solid transparent',
              borderBottom: '8px solid transparent'
            }
          }}
        >
          {message.role === 'assistant' ? (
            <MarkdownText 
              variant="body1" 
              sx={{ 
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                fontSize: '0.8rem'
              }}
            >
              {displayContent}
            </MarkdownText>
          ) : (
            <Typography 
              variant="body1" 
              sx={{ 
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                fontSize: '0.95rem'
              }}
            >
              {displayContent}
            </Typography>
          )}
        </Box>

        {/* Timestamp */}
        <Typography 
          variant="caption" 
          color="text.secondary"
          sx={{ 
            display: 'block', 
            mt: 1,
            textAlign: message.role === 'user' ? 'right' : 'left',
            px: 1
          }}
        >
          {new Date(message.timestamp).toLocaleTimeString()}
        </Typography>
      </Box>

      {/* User Avatar */}
      {message.role === 'user' && (
        <Avatar 
          sx={{ 
            width: 32, 
            height: 32, 
            bgcolor: 'grey.400',
            ml: 2,
            mt: 0.5,
            flexShrink: 0,
            fontSize: '0.9rem'
          }}
        >
          U
        </Avatar>
      )}
    </Box>
  );
};