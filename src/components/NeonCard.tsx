import React from 'react';

export type NeuroProfile = {
  ui: {
    bgTop: string;
    bgBottom: string;
    text: string;
    borderA: string;
    borderB: string;
    borderC?: string;
  };
  physics: {
    glow: "High" | "Medium" | "Low";
  };
};

type NeonCardProps = {
  children: React.ReactNode;
  profile: NeuroProfile;
  className?: string;
  variant?: 'primary' | 'secondary' | 'passive';
};

export default function NeonCard({ children, profile, className, variant = 'primary' }: NeonCardProps) {
  const { ui, physics } = profile;

  const getGlowStyles = () => {
    if (variant === 'passive') {
      return {
        boxShadow: 'none',
        border: `1px solid rgba(255, 255, 255, 0.1)`,
      };
    }

    const intensityMultiplier = variant === 'secondary' ? 0.4 : 1;
    const glowSize = physics.glow === "High" ? 25 : physics.glow === "Medium" ? 15 : 6;
    
    return {
      border: `1px solid ${ui.borderA}`,
      boxShadow: `
        0 0 ${glowSize * intensityMultiplier}px ${ui.borderA},
        0 0 ${40 * intensityMultiplier}px ${ui.borderB}${ui.borderC ? `, 0 0 ${80 * intensityMultiplier}px ${ui.borderC}` : ''}
      `,
    };
  };

  const glowStyles = getGlowStyles();

  return (
    <div
      className={`neon-card transition-all duration-300 ${className || ""}`}
      style={{
        background: `linear-gradient(145deg, ${ui.bgTop}, ${ui.bgBottom})`,
        color: ui.text,
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '20px',
        ...glowStyles
      }}
    >
      {children}
    </div>
  );
}
