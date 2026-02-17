module.exports = {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue'
  ],
  theme: {
    extend: {
      fontSize: {
        10: '0.625rem', // 10px = 0.625rem
        12: '0.75rem', // 12px = 0.75rem
        14: '0.875rem', // 14px = 0.875rem
        16: '1rem', // 16px = 1rem
        18: '1.125rem', // 18px = 1.125rem
        20: '1.25rem', // 20px = 1.25rem
        24: '1.5rem', // 24px = 1.5rem
        28: '1.75rem', // 28px = 1.75rem
        32: '2rem', // 32px = 2rem
        36: '2.25rem', // 36px = 2.25rem
        40: '2.5rem', // 40px = 2.5rem
        62: '3.875rem', // 62px = 3.875rem
        64: '4rem', // 64px = 4rem
        74: '4.625rem' // 74px = 4.625rem
      },
      colors: {
        main: '#002B77',
        secondary: '#0068B2',
        grey: '#797687',
        blue: '#057BBF',
        'under-line': '#0000001A',
        'main-light-1': '#002B771A',
        'main-light-4': '#002B7766'
      },
      transitionProperty: {
        'height': 'height',
        'spacing': 'margin, padding',
        'scale': 'scale',
      },
      transitionDuration: {
        '400': '400ms',
        '2000': '2000ms',
      },
      transitionTimingFunction: {
        'bounce-in': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'in-out-expo': 'cubic-bezier(0.87, 0, 0.13, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-in-bottom': 'slideInBottom 0.5s ease-out',
        'slide-in-left': 'slideInLeft 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.5s ease-out',
        'bounce': 'bounce 1s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'ping-slow': 'ping 3s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'reveal': 'reveal 1.5s ease forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInBottom: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        bounce: {
          '0%, 100%': {
            transform: 'translateY(-5%)',
            animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)',
          },
          '50%': {
            transform: 'translateY(0)',
            animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)',
          },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' }
        },
        reveal: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      }
    }
  }
}
