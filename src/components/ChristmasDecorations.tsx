import React from 'react';
import treeImg from '../assets/christmas/christmas-tree.png';
import wreathImg from '../assets/christmas/wreath.png';
import bellsImg from '../assets/christmas/bells.png';
import ornamentRedImg from '../assets/christmas/ornament-red.png';
import ornamentGreenImg from '../assets/christmas/ornament-green.png';
import hollyCornerImg from '../assets/christmas/holly-corner.png';
import giftRedImg from '../assets/christmas/gift-red-gold.png';
import giftGreenImg from '../assets/christmas/gift-green-tall.png';
import candlesImg from '../assets/christmas/candles.png';
import starGoldImg from '../assets/christmas/golden-star.png';
import gingerbreadImg from '../assets/christmas/gingerbread-man.png';
import stockingRedImg from '../assets/christmas/stocking-red.png';
import candyCaneImg from '../assets/christmas/candy-cane.png';

export {
  treeImg,
  wreathImg,
  bellsImg,
  ornamentRedImg,
  ornamentGreenImg,
  hollyCornerImg,
  giftRedImg,
  giftGreenImg,
  candlesImg,
  starGoldImg,
  gingerbreadImg,
  stockingRedImg,
  candyCaneImg,
};

/**
 * Prominent Festive Holly & Berry Corner Decoration
 */
export const ChristmasCorner: React.FC<{
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
  style?: React.CSSProperties;
}> = ({
  position = 'top-left',
  className = 'w-12 h-12 sm:w-14 sm:h-14',
  style,
}) => {
  const transformClass = {
    'top-left': '',
    'top-right': 'scale-x-[-1]',
    'bottom-left': 'scale-y-[-1]',
    'bottom-right': 'scale-[-1]',
  }[position];

  return (
    <img
      src={hollyCornerImg}
      alt=""
      aria-hidden="true"
      className={`absolute select-none pointer-events-none drop-shadow-md object-contain z-10 transition-transform ${transformClass} ${className}`}
      style={style}
    />
  );
};
