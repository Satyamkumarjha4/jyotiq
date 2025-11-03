import React from 'react';
import { 
  Box, 
  Typography, 
  Chip, 
  Link, 
  Container 
} from '@mui/material';
import { styled } from '@mui/material/styles';

const TopBanner = styled(Box)(({ theme }) => ({
  backgroundColor: '#2c3e50',
  color: 'white',
  py: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2
}));

const TopBannerComponent = ({ onPricingClick }) => {
  return (
    // <TopBanner>
    //   <Container 
    //     maxWidth="lg" 
    //     sx={{ 
    //       display: 'flex', 
    //       justifyContent: 'center', 
    //       alignItems: 'center',
    //       py: 1
    //     }}
    //   >
    //     <Box 
    //       sx={{ 
    //         display: 'flex', 
    //         alignItems: 'center', 
    //         gap: { xs: 1, sm: 2 },
    //         flexWrap: 'wrap',
    //         justifyContent: 'center'
    //       }}
    //     >
    //       <Box sx={{ 
    //         width: { xs: 20, sm: 24 }, 
    //         height: { xs: 20, sm: 24 }, 
    //         borderRadius: '50%', 
    //         backgroundColor: '#e74c3c',
    //         display: 'flex',
    //         alignItems: 'center',
    //         justifyContent: 'center',
    //         color: 'white',
    //         fontSize: { xs: '10px', sm: '12px' },
    //         fontWeight: 'bold'
    //       }}>
    //         %
    //       </Box>
    //       <Chip 
    //         label="SALE" 
    //         size="small" 
    //         sx={{ 
    //           backgroundColor: '#27ae60', 
    //           color: 'white', 
    //           fontWeight: 'bold',
    //           fontSize: { xs: '0.7rem', sm: '0.75rem' }
    //         }} 
    //       />
    //       <Typography 
    //         variant="body2" 
    //         sx={{ 
    //           fontWeight: 500,
    //           fontSize: { xs: '0.8rem', sm: '0.875rem' },
    //           textAlign: 'center'
    //         }}
    //       >
    //         Buy now and save 90% off today
    //       </Typography>
    //       <Link 
    //         onClick={onPricingClick}
    //         sx={{ 
    //           color: 'white', 
    //           textDecoration: 'underline', 
    //           cursor: 'pointer',
    //           fontSize: { xs: '0.8rem', sm: '0.875rem' },
    //           fontWeight: 500,
    //           '&:hover': {
    //             textDecoration: 'none'
    //           }
    //         }}
    //       >
    //         See plans & pricing
    //       </Link>
    //     </Box>
    //   </Container>
    // </TopBanner>
    <></>
  );
};

export default TopBannerComponent;