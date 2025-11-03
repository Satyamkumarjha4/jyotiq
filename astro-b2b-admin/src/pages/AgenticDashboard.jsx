import React, { useState, useRef, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Paper, 
  TextField, 
  Button, 
  Box, 
  Avatar, 
  Grid, 
  Card, 
  CardContent, 
  CardMedia, 
  CardActionArea, 
  Divider, 
  IconButton,
  AppBar,
  Toolbar
} from '@mui/material';
import { Send as SendIcon, Star as StarIcon } from 'lucide-react';

// Sample data for astrologers
const astrologers = [
  {
    id: 1,
    name: "Mystic Maya",
    avatar: "/api/placeholder/150/150",
    speciality: "Tarot & Zodiac",
    experience: "15 years",
    description: "Mystic Maya specializes in combining tarot readings with zodiac insights for detailed life predictions.",
    style: "compassionate and detailed",
    responses: {
      greeting: "I sense a powerful energy around you today. How may I illuminate your path?",
      love: "The stars suggest a significant romantic development is approaching. Your heart chakra is opening to new possibilities.",
      career: "Your professional path is aligned with Mercury's current position. Expect communication breakthroughs at work.",
      health: "I see that your energy is slightly imbalanced. Focus on grounding exercises under the next full moon.",
      finance: "Venus is influencing your financial sector. This is an auspicious time for investments, but avoid impulsive purchases."
    }
  },
  {
    id: 2,
    name: "Cosmic Carl",
    avatar: "/api/placeholder/150/150",
    speciality: "Planetary Alignments",
    experience: "20 years",
    description: "Cosmic Carl studies the movement of planets to predict how cosmic forces will influence your life journey.",
    style: "scientific and precise",
    responses: {
      greeting: "The planets are in an interesting configuration today. What cosmic insights are you seeking?",
      love: "Mars and Venus form a trine in your chart, indicating passionate encounters and deeper emotional connections in the coming weeks.",
      career: "Saturn's position suggests a period of professional restructuring. Patience will lead to stability by the next quarter.",
      health: "Jupiter's influence indicates that your vitality will improve, but Neptune warns against overindulgence in the next month.",
      finance: "The current lunar phase suggests financial fluctuations. Create a reserve fund before Mercury's next retrograde."
    }
  },
  {
    id: 3,
    name: "Stellar Sophia",
    avatar: "/api/placeholder/150/150",
    speciality: "Numerology & Astrology",
    experience: "12 years",
    description: "Stellar Sophia combines the ancient sciences of numerology and astrology for holistic spiritual guidance.",
    style: "intuitive and spiritual",
    responses: {
      greeting: "I've been drawn to your energy today. What wisdom from the stars do you seek?",
      love: "Your love vibration is currently at a 7, which aligns with spiritual connections. An unexpected encounter may transform your perspective on relationships.",
      career: "Your career path numerology indicates a cycle of completion. Prepare for new beginnings within three moon cycles.",
      health: "The number 4 is prominent in your health sector, suggesting a need for stability in your daily routines and diet.",
      finance: "Your financial vibration is shifting toward abundance. The number 8 will be significant in monetary matters this season."
    }
  }
];

// Common questions for quick selection
const commonQuestions = [
  "What do the stars say about my love life?",
  "How will my career develop in the coming months?",
  "What should I know about my health?",
  "Any insights about my financial situation?"
];

// Function to get response based on question content
const getResponse = (question, selectedAstrologer) => {
  const lowerQuestion = question.toLowerCase();
  
  if (lowerQuestion.includes("love") || lowerQuestion.includes("relationship") || lowerQuestion.includes("partner")) {
    return selectedAstrologer.responses.love;
  } else if (lowerQuestion.includes("career") || lowerQuestion.includes("job") || lowerQuestion.includes("work") || lowerQuestion.includes("profession")) {
    return selectedAstrologer.responses.career;
  } else if (lowerQuestion.includes("health") || lowerQuestion.includes("wellness") || lowerQuestion.includes("sick")) {
    return selectedAstrologer.responses.health;
  } else if (lowerQuestion.includes("money") || lowerQuestion.includes("finance") || lowerQuestion.includes("wealth") || lowerQuestion.includes("financial")) {
    return selectedAstrologer.responses.finance;
  } else {
    // Default response for other questions
    return `As ${selectedAstrologer.name}, I sense that your question about "${question}" is connected to your life path number. The stars suggest this is a time of transformation and growth in this area. Would you like me to explore this further with a more specific reading?`;
  }
};

const AgenticDashboard = () => {
  const [selectedAstrologer, setSelectedAstrologer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle astrologer selection
  const handleSelectAstrologer = (astrologer) => {
    setSelectedAstrologer(astrologer);
    setMessages([
      { 
        sender: 'astrologer', 
        text: astrologer.responses.greeting,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      }
    ]);
  };

  // Handle sending a message
  const handleSendMessage = () => {
    if (input.trim() === '') return;
    
    // Add user message
    const userMessage = {
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Generate astrologer response
    setTimeout(() => {
      const astrologerResponse = {
        sender: 'astrologer',
        text: getResponse(input, selectedAstrologer),
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };
      
      setMessages(prev => [...prev, astrologerResponse]);
    }, 1000);
    
    setInput('');
  };

  // Handle quick question selection
  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  // Handle back to selection
  const handleBackToSelection = () => {
    setSelectedAstrologer(null);
    setMessages([]);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f5f5f5' }}>
      <AppBar position="static" sx={{ bgcolor: '#673ab7' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Cosmic Connections: Astrological Advisor
          </Typography>
          <IconButton color="inherit">
            <StarIcon size={24} />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4, display: 'flex', flexDirection: 'column' }}>
        {!selectedAstrologer ? (
          // Astrologer selection screen
          <Box>
            <Typography variant="h4" align="center" gutterBottom>
              Choose Your Celestial Guide
            </Typography>
            <Typography variant="body1" align="center" sx={{ mb: 4 }}>
              Select an astrologer to receive personalized cosmic insights and predictions
            </Typography>
            
            <Grid container spacing={4} justifyContent="center">
              {astrologers.map((astrologer) => (
                <Grid item xs={12} sm={6} md={4} key={astrologer.id}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 8px 16px rgba(103, 58, 183, 0.3)',
                      }
                    }}
                  >
                    <CardActionArea onClick={() => handleSelectAstrologer(astrologer)}>
                      <Box sx={{ bgcolor: '#ede7f6', p: 2, textAlign: 'center' }}>
                        <Avatar
                          src={astrologer.avatar}
                          alt={astrologer.name}
                          sx={{ width: 100, height: 100, mx: 'auto', border: '3px solid #673ab7' }}
                        />
                      </Box>
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography gutterBottom variant="h5" component="div" sx={{ color: '#673ab7' }}>
                          {astrologer.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          <strong>Specialty:</strong> {astrologer.speciality}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          <strong>Experience:</strong> {astrologer.experience}
                        </Typography>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                          {astrologer.description}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        ) : (
          // Chat interface
          <Grid container spacing={2} sx={{ height: '100%' }}>
            <Grid item xs={12} md={3}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar src={selectedAstrologer.avatar} alt={selectedAstrologer.name} sx={{ mr: 2, border: '2px solid #673ab7' }} />
                  <Box>
                    <Typography variant="h6">{selectedAstrologer.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{selectedAstrologer.speciality}</Typography>
                  </Box>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Button 
                  variant="outlined" 
                  fullWidth 
                  onClick={handleBackToSelection}
                  sx={{ mb: 2 }}
                >
                  Change Astrologer
                </Button>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Reading Style: {selectedAstrologer.style}
                </Typography>
              </Paper>
              
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Common Questions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {commonQuestions.map((question, index) => (
                    <Button 
                      key={index} 
                      variant="text" 
                      color="secondary" 
                      onClick={() => handleQuickQuestion(question)}
                      sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                    >
                      {question}
                    </Button>
                  ))}
                </Box>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={9} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Paper sx={{ 
                p: 2, 
                mb: 2, 
                flexGrow: 1, 
                display: 'flex', 
                flexDirection: 'column',
                height: '60vh',
                maxHeight: '60vh',
                overflowY: 'hidden'
              }}>
                <Typography variant="h6" gutterBottom sx={{ color: '#673ab7' }}>
                  Your Cosmic Conversation
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Box sx={{ overflowY: 'auto', flexGrow: 1, p: 1 }}>
                  {messages.map((message, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                        mb: 2
                      }}
                    >
                      {message.sender === 'astrologer' && (
                        <Avatar 
                          src={selectedAstrologer.avatar} 
                          alt={selectedAstrologer.name} 
                          sx={{ mr: 1, width: 36, height: 36 }} 
                        />
                      )}
                      
                      <Box
                        sx={{
                          maxWidth: '70%',
                          p: 2,
                          borderRadius: 2,
                          bgcolor: message.sender === 'user' ? '#673ab7' : '#f0f0f0',
                          color: message.sender === 'user' ? 'white' : 'black',
                        }}
                      >
                        <Typography variant="body1">{message.text}</Typography>
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.7 }}>
                          {message.timestamp}
                        </Typography>
                      </Box>
                      
                      {message.sender === 'user' && (
                        <Avatar sx={{ ml: 1, width: 36, height: 36, bgcolor: '#9575cd' }}>
                          {/* Default user avatar */}
                          U
                        </Avatar>
                      )}
                    </Box>
                  ))}
                  <div ref={messagesEndRef} />
                </Box>
              </Paper>
              
              <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Ask about your cosmic destiny..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused fieldset': {
                        borderColor: '#673ab7',
                      },
                    },
                  }}
                />
                <Button 
                  variant="contained" 
                  color="secondary" 
                  endIcon={<SendIcon size={18} />}
                  onClick={handleSendMessage}
                  sx={{ px: 3, py: 1.5, bgcolor: '#673ab7' }}
                >
                  Send
                </Button>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default AgenticDashboard;