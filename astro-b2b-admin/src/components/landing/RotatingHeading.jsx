import React, { useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import Typewriter from 'typewriter-effect/dist/core';

const RotatingHeading = () => {
  const typewriterRef = useRef(null);

  useEffect(() => {
    if (typewriterRef.current) {
      // Clear any existing content
      typewriterRef.current.innerHTML = '';

      const typewriter = new Typewriter(typewriterRef.current, {
        loop: true,
        delay: 75,
        deleteSpeed: 30,
        pauseFor: 1800,
        cursor: '|',
        cursorClassName: 'typewriter-cursor lg',
        wrapperClassName: 'typewriter-wrapper',
        skipAddStyles: true, // We'll add our own styles
      });

      const baseStyle = `
        font-weight: 700;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-family: 'Inter', 'Roboto', sans-serif;
        line-height: 1.1;
        display: inline-block;
      `;

      typewriter
        .pauseFor(500)
        .typeString(`<span style="${baseStyle}">10X Your Revenue with <strong>Jyotiq Agents</strong></span>`)
        .pauseFor(2500)
        .deleteAll(50)
        .typeString(`<span style="${baseStyle}">Transform Your <strong>Astrology Business</strong></span>`)
        .pauseFor(2500)
        .deleteAll(50)
        .typeString(`<span style="${baseStyle}">Get Premium <strong>Client Outreach</strong></span>`)
        .pauseFor(2500)
        .deleteAll(50)
        .typeString(`<span style="${baseStyle}">Scale with <strong>AI-Powered Predictions</strong></span>`)
        .pauseFor(2500)
        .deleteAll(50)
        .start();
    }
  }, []);

  return (
    <Box sx={{
      textAlign: 'center',
      mb: 4,
      minHeight: { xs: 100, md: 140 },
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      '& .typewriter-wrapper': {
        fontSize: { xs: '2rem', sm: '2.5rem', md: '3.5rem', lg: '4rem' },
        lineHeight: 1.1,
        fontFamily: '"Inter", "Roboto", sans-serif',
        textAlign: 'center',
        maxWidth: '100%',
        wordWrap: 'break-word',
      },
      '& .typewriter-cursor': {
        color: '#4338ca',
        fontSize: { xs: '2.5rem', sm: '3rem', md: '4rem', lg: '4.5rem' }, // ⬅ bigger cursor
        fontWeight: 400,
        lineHeight: 1,
        animation: 'blink 1s infinite',
        transform: 'scaleY(1)', // ⬅ makes it taller
        '@keyframes blink': {
          '0%, 50%': { opacity: 1 },
          '51%, 100%': { opacity: 0 },
        },
      }

    }}>
      <div
        ref={typewriterRef}
        style={{
          width: '100%',
          minHeight: '80px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      />
      <style jsx>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </Box>
  );
};

export default RotatingHeading;