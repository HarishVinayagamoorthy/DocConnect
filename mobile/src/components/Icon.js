import React from 'react';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { colors } from '../theme/colors';

export default function Icon({
  name,
  size = 24,
  color = colors.textPrimary,
  style,
  focused = false,
}) {
  const iconColor = color;

  switch (name) {
    case 'home':
    case 'home-outline':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={focused ? iconColor : 'none'}
          />
          <Path
            d="M9 21V12H15V21"
            stroke={focused ? '#FFF' : iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'search':
    case 'search-outline':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle
            cx="11"
            cy="11"
            r="7"
            stroke={iconColor}
            strokeWidth="2"
            fill={focused ? iconColor : 'none'}
          />
          <Path
            d="M20 20L16 16"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'chats':
    case 'chat':
    case 'chat-outline':
    case 'send':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3098 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 20.0005 12.5 20C11.1801 20.0034 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C3.99948 9.92179 4.44061 8.37488 5.27072 7.03258C6.10083 5.69028 7.28825 4.6056 8.7 3.90003C9.87812 3.30496 11.1801 2.99659 12.5 3H13C15.0843 3.11502 17.053 3.99479 18.5291 5.47089C20.0052 6.94699 20.885 8.91569 21 11V11.5Z"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={focused ? iconColor : 'none'}
          />
        </Svg>
      );

    case 'paper-plane':
    case 'send-message':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M22 2L11 13"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M22 2L15 22L11 13L2 9L22 2Z"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={focused ? iconColor : 'none'}
          />
        </Svg>
      );

    case 'camera':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx="12"
            cy="13"
            r="4"
            stroke={iconColor}
            strokeWidth="2"
          />
        </Svg>
      );

    case 'settings-slider':
    case 'connect':
    case 'slider':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M4 21V14" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M4 10V3" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M12 21V12" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M12 8V3" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M20 21V16" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M20 12V3" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M1 14H7" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M9 8H15" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M17 16H23" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'add-user':
    case 'user-plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx="8.5"
            cy="7"
            r="4"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M20 8V14" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M23 11H17" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'heart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={focused ? iconColor : 'none'}
          />
        </Svg>
      );

    case 'cursor-click':
    case 'share':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M4 12V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V12"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M16 6L12 2L8 6"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 2V15"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'arrow-up-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M7 17L17 7" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M7 7H17V17" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'zoom-in':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="11" cy="11" r="8" stroke={iconColor} strokeWidth="2" />
          <Path d="M21 21L16.65 16.65" stroke={iconColor} strokeWidth="2" strokeLinecap="round" />
          <Path d="M11 8V14" stroke={iconColor} strokeWidth="2" strokeLinecap="round" />
          <Path d="M8 11H14" stroke={iconColor} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'external-link':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M18 13V19C18 19.5304 17.7893 20.0391 17.4142 20.4142C17.0391 20.7893 16.5304 21 16 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V8C3 7.46957 3.21071 6.96086 3.58579 6.58579C3.96086 6.21071 4.46957 6 5 6H11" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M15 3H21V9" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M10 14L21 3" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M5 12H19" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M12 5L19 12L12 19" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-left':
    case 'back':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M19 12H5" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M12 19L5 12L12 5" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'location-pin':
    case 'pin':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="12" cy="10" r="3" stroke={iconColor} strokeWidth="2" />
        </Svg>
      );

    case 'plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M12 5V19" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M5 12H19" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'close':
    case 'x':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M18 6L6 18" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M6 6L18 18" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M20 6L9 17L4 12" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'image':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke={iconColor} strokeWidth="2" />
          <Circle cx="8.5" cy="8.5" r="1.5" stroke={iconColor} strokeWidth="2" />
          <Path d="M21 15L16 10L5 21" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'logout':
    case 'log-out':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M16 17L21 12L16 7"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M21 12H9"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="12" r="10" stroke={iconColor} strokeWidth="2" />
        </Svg>
      );
  }
}
