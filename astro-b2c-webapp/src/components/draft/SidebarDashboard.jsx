{/* Sidebar */ }
<Grid >
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        <div>

            {/* Current Dasha */}
            <Fade in timeout={2000}>
                <Card sx={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 3,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                }}>
                    <Box
                        sx={{
                            position: 'absolute',
                            top: -30,
                            right: -30,
                            width: '120px',
                            height: '120px',
                            opacity: 0.15,
                            fontSize: '80px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            animation: 'rotate 30s linear infinite',
                            background: 'radial-gradient(circle, rgba(255, 215, 0, 0.1) 0%, transparent 70%)',
                            borderRadius: '50%',
                        }}
                    >
                        <img src="astrosigns.png" alt="Astro Signs" style={{ width: 100 }} />
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                            <Avatar sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                width: 40,
                                height: 40,
                            }}>
                                <Timelapse sx={{ color: 'white' }} />
                            </Avatar>
                            <Typography
                                variant="h5"
                                fontWeight="bold"
                                sx={{
                                    background: 'linear-gradient(135deg, #ffd700 0%, #fff 50%, #ffd700 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
                                }}
                            >
                                🪐 Cosmic Timeline
                            </Typography>
                        </Box>

                        {loadingStates.dasha ? (
                            <Box sx={{ py: 4 }}>
                                <SpiritualLoader {...LoadingStates.DASHA} />
                            </Box>
                        ) : dashboardData.currentDasha ? (
                            <>
                                {/* Current Period Summary */}
                                <Box sx={{
                                    mb: 2,
                                    p: 2,
                                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                                    borderRadius: 2,
                                    border: '1px solid rgba(102, 126, 234, 0.2)'
                                }}>
                                    <Typography variant="subtitle2" sx={{ color: '#667eea', fontWeight: 'bold' }} gutterBottom>
                                        ✨ Currently Running Period
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                        <Chip
                                            label={`${zodiacSigns[dashboardData.currentDasha.mahadasha]?.icon || '🪐'} Maha: ${dashboardData.currentDasha.mahadasha}`}
                                            sx={{
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                color: 'white',
                                                fontWeight: 'bold'
                                            }}
                                        />
                                        <Chip
                                            label={`${zodiacSigns[dashboardData.currentDasha.antardasha]?.icon || '🌟'} Antar: ${dashboardData.currentDasha.antardasha}`}
                                            sx={{
                                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                                color: 'white',
                                                fontWeight: 'bold'
                                            }}
                                        />
                                        <Chip
                                            label={`${zodiacSigns[dashboardData.currentDasha.pratyantardasha]?.icon || '⭐'} Pratyantar: ${dashboardData.currentDasha.pratyantardasha}`}
                                            sx={{
                                                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                                color: 'white',
                                                fontWeight: 'bold'
                                            }}
                                        />
                                    </Box>
                                    <Typography variant="caption" display="block" sx={{ mt: 1.5, fontStyle: 'italic' }}>
                                        📅 {dashboardData.currentDasha.start_date} to {dashboardData.currentDasha.end_date}
                                    </Typography>
                                </Box>

                                {/* Detailed Dasha Explorer */}
                                <Accordion sx={{
                                    background: 'transparent',
                                    boxShadow: 'none',
                                    '&:before': { display: 'none' }
                                }}>
                                    <AccordionSummary
                                        expandIcon={<ExpandMoreIcon sx={{ color: '#667eea' }} />}
                                        sx={{
                                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                                            borderRadius: 1,
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                                            }
                                        }}
                                    >
                                        <Typography variant="subtitle1" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                                            View Dasha Timeline
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            {/* Mahadasha Selection */}
                                            <FormControl size="small" fullWidth>
                                                <InputLabel>Select Mahadasha</InputLabel>
                                                <Select
                                                    value={selectedMaha || ''}
                                                    onChange={(e) => setSelectedMaha(e.target.value)}
                                                    label="Select Mahadasha"
                                                >
                                                    {dashboardData.dasha_list?.map((maha) => (
                                                        <MenuItem key={maha.maha_dasha_planet} value={maha.maha_dasha_planet}>
                                                            {zodiacSigns[maha.maha_dasha_planet]?.icon || '🪐'} {maha.maha_dasha_planet} Mahadasha
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>

                                            {/* Antardasha Selection - Show only if Mahadasha is selected */}
                                            {selectedMaha && (
                                                <FormControl size="small" fullWidth>
                                                    <InputLabel>Select Antardasha</InputLabel>
                                                    <Select
                                                        value={selectedAntar || ''}
                                                        onChange={(e) => setSelectedAntar(e.target.value)}
                                                        label="Select Antardasha"
                                                    >
                                                        {selectedMahaDasha?.antar_dashas?.map((antar) => (
                                                            <MenuItem
                                                                key={antar.antar_dasha_planet}
                                                                value={antar.antar_dasha_planet}
                                                            >
                                                                {zodiacSigns[antar.antar_dasha_planet]?.icon || '🌟'} {antar.antar_dasha_planet} ({antar.antar_start_date} - {antar.antar_end_date})
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            )}

                                            {/* Show Pratyantar Details if both Maha and Antar are selected */}
                                            {selectedMaha && selectedAntar && selectedAntarDasha && (
                                                <Box sx={{ mt: 2 }}>
                                                    <Typography variant="subtitle2" sx={{ color: '#667eea', fontWeight: 'bold' }} gutterBottom>
                                                        ⭐ Pratyantar Periods
                                                    </Typography>
                                                    <List dense>
                                                        {selectedAntarDasha.pratyantar_dashas?.map((pratyantar, index) => (
                                                            <ListItem
                                                                key={index}
                                                                sx={{
                                                                    bgcolor: pratyantar.pratyantar_dasha_planet ===
                                                                        dashboardData.currentDasha?.pratyantardasha ?
                                                                        'rgba(102, 126, 234, 0.1)' : 'transparent',
                                                                    borderRadius: 1,
                                                                    border: pratyantar.pratyantar_dasha_planet ===
                                                                        dashboardData.currentDasha?.pratyantardasha ?
                                                                        '1px solid rgba(102, 126, 234, 0.3)' : 'none'
                                                                }}
                                                            >
                                                                <ListItemText
                                                                    primary={
                                                                        <Typography sx={{ fontWeight: 'medium' }}>
                                                                            {zodiacSigns[pratyantar.pratyantar_dasha_planet]?.icon || '⭐'} {pratyantar.pratyantar_dasha_planet}
                                                                        </Typography>
                                                                    }
                                                                    secondary={`📅 ${pratyantar.pratyantar_start_date} - ${pratyantar.pratyantar_end_date}`}
                                                                />
                                                            </ListItem>
                                                        )) || (
                                                                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                                                                    No pratyantar data available
                                                                </Typography>
                                                            )}
                                                    </List>
                                                </Box>
                                            )}
                                        </Box>
                                    </AccordionDetails>
                                </Accordion>
                            </>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 3 }}>
                                <SpaIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                    Complete your profile to see your planetary periods
                                </Typography>
                                <Button
                                    size="small"
                                    onClick={() => navigate('/profile')}
                                    sx={{
                                        mt: 1,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white'
                                    }}
                                >
                                    Complete Profile
                                </Button>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            </Fade>

            {/* Recent Chats */}
            <Fade in timeout={2200}>
                <Card sx={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 3,
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                }}>
                    <Box
                        sx={{
                            position: 'absolute',
                            top: -20,
                            right: -20,
                            width: '100px',
                            height: '100px',
                            opacity: 0.15,
                            fontSize: '60px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            animation: 'float 4s ease-in-out infinite',
                            background: 'radial-gradient(circle, rgba(255, 182, 193, 0.2) 0%, transparent 70%)',
                            borderRadius: '50%',
                        }}
                    >
                        💫
                    </Box>
                    <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Avatar sx={{
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                width: 40,
                                height: 40,
                            }}>
                                <ChatIcon sx={{ color: 'white' }} />
                            </Avatar>
                            <Typography
                                variant="h6"
                                fontWeight="bold"
                                sx={{
                                    background: 'linear-gradient(135deg, #ffd700 0%, #fff 50%, #ffd700 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
                                }}
                            >
                                💬 Mystical Sessions
                            </Typography>
                        </Box>
                        {dashboardData.recentChats.length > 0 ? (
                            <List dense>
                                {dashboardData.recentChats.map((chat, index) => (
                                    <React.Fragment key={chat.id}>
                                        <Zoom in timeout={2200 + (index * 100)}>
                                            <ListItem sx={{ px: 0 }}>
                                                <ListItemIcon>
                                                    <Avatar
                                                        sx={{
                                                            width: 32,
                                                            height: 32,
                                                            background: chat.type === 'love' ?
                                                                'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' :
                                                                chat.type === 'career' ?
                                                                    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' :
                                                                    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                                                        }}
                                                    >
                                                        {chat.type === 'love' ? <LoveIcon fontSize="small" /> :
                                                            chat.type === 'career' ? <CareerIcon fontSize="small" /> :
                                                                <HealthIcon fontSize="small" />}
                                                    </Avatar>
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={
                                                        <Typography variant="body2" fontWeight="medium">
                                                            {chat.title}
                                                        </Typography>
                                                    }
                                                    secondary={
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                            🧙‍♂️ {chat.agent} • {chat.time}
                                                        </Typography>
                                                    }
                                                />
                                            </ListItem>
                                        </Zoom>
                                        {index < dashboardData.recentChats.length - 1 && <Divider />}
                                    </React.Fragment>
                                ))}
                            </List>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 2 }}>
                                <ChatIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                    No conversations yet
                                </Typography>
                                <Button
                                    size="small"
                                    onClick={() => navigate('/chat')}
                                    sx={{
                                        mt: 1,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white'
                                    }}
                                >
                                    Start Your First Chat
                                </Button>
                            </Box>
                        )}
                    </CardContent>
                </Card>
            </Fade>
        </div>

        {/* Today's Panchang */}
        <Fade in timeout={2400}>
            <Card sx={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                },
                transition: 'all 0.3s ease',
            }}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: -25,
                        right: -25,
                        width: '110px',
                        height: '110px',
                        opacity: 0.15,
                        fontSize: '70px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'float 6s ease-in-out infinite reverse',
                        background: 'radial-gradient(circle, rgba(173, 216, 230, 0.2) 0%, transparent 70%)',
                        borderRadius: '50%',
                    }}
                >
                    🌕
                </Box>
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <Avatar sx={{
                            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                            width: 40,
                            height: 40,
                        }}>
                            <MoonIcon sx={{ color: 'white' }} />
                        </Avatar>
                        <Typography
                            variant="h6"
                            fontWeight="bold"
                            sx={{
                                background: 'linear-gradient(135deg, #ffd700 0%, #fff 50%, #ffd700 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
                            }}
                        >
                            📅 Sacred Panchang
                        </Typography>
                    </Box>

                    {loadingStates.panchang ? (
                        <Box sx={{ py: 4 }}>
                            <SpiritualLoader {...LoadingStates.PANCHANG} />
                        </Box>
                    ) : dashboardData.todaysPanchang ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {/* Tithi Section */}
                            <Box sx={{
                                p: 2,
                                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                                borderRadius: 2,
                                border: '1px solid rgba(102, 126, 234, 0.2)'
                            }}>
                                <Typography variant="subtitle2" sx={{ color: '#667eea', fontWeight: 'bold' }} gutterBottom>
                                    🌙 Tithi
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography variant="body2">Name:</Typography>
                                    <Typography variant="body2" fontWeight="medium">
                                        {dashboardData.todaysPanchang.tithi_durations?.tithi_name || 'N/A'}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2">Paksha:</Typography>
                                    <Typography variant="body2" fontWeight="medium">
                                        {dashboardData.todaysPanchang.tithi_durations?.paksha || 'N/A'}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Nakshatra Section */}
                            <Box sx={{
                                p: 2,
                                background: 'linear-gradient(135deg, rgba(240, 147, 251, 0.1) 0%, rgba(245, 87, 108, 0.1) 100%)',
                                borderRadius: 2,
                                border: '1px solid rgba(240, 147, 251, 0.2)'
                            }}>
                                <Typography variant="subtitle2" sx={{ color: '#f093fb', fontWeight: 'bold' }} gutterBottom>
                                    ⭐ Nakshatra
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2">Name:</Typography>
                                    <Typography variant="body2" fontWeight="medium">
                                        {dashboardData.todaysPanchang.nakshatra_durations?.nakshatra || 'N/A'}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Yoga Section */}
                            <Box sx={{
                                p: 2,
                                background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)',
                                borderRadius: 2,
                                border: '1px solid rgba(79, 172, 254, 0.2)'
                            }}>
                                <Typography variant="subtitle2" sx={{ color: '#4facfe', fontWeight: 'bold' }} gutterBottom>
                                    🧘‍♂️ Yoga
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2">Name:</Typography>
                                    <Typography variant="body2" fontWeight="medium">
                                        {dashboardData.todaysPanchang.yoga_durations?.yoga_name || 'N/A'}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Additional Info */}
                            <Box sx={{
                                p: 2,
                                background: 'linear-gradient(135deg, rgba(67, 233, 123, 0.1) 0%, rgba(56, 249, 215, 0.1) 100%)',
                                borderRadius: 2,
                                border: '1px solid rgba(67, 233, 123, 0.2)'
                            }}>
                                <Typography variant="subtitle2" sx={{ color: '#43e97b', fontWeight: 'bold' }} gutterBottom>
                                    📋 Additional Details
                                </Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography variant="body2">Day:</Typography>
                                    <Typography variant="body2" fontWeight="medium">
                                        {dashboardData.todaysPanchang.vedicweekday?.name || 'N/A'}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2">Month:</Typography>
                                    <Typography variant="body2" fontWeight="medium">
                                        {dashboardData.todaysPanchang.lunar_month_info?.lunar_month_name || 'N/A'}
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    ) : (
                        <Box sx={{ textAlign: 'center', py: 3 }}>
                            <MoonIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                Unable to load today's panchang
                            </Typography>
                            <Button
                                size="small"
                                onClick={loadPanchangData}
                                sx={{
                                    mt: 1,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white'
                                }}
                            >
                                Retry
                            </Button>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </Fade>
    </Box>
</Grid>