import type { GlobalThemeOverrides } from 'naive-ui'

export const lightThemeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#1d4270',
    primaryColorHover: '#122c4d',
    primaryColorPressed: '#0a1a2e',
    primaryColorSuppl: '#1d4270',
    bodyColor: '#faf9f6',
    cardColor: '#ffffff',
    modalColor: '#ffffff',
    popoverColor: '#ffffff',
    tableColor: '#ffffff',
    inputColor: '#ffffff',
    actionColor: '#f4f1ea',
    textColorBase: '#2d2c2a',
    textColor1: '#2d2c2a',
    textColor2: '#5c5954',
    textColor3: '#949089',
    dividerColor: '#e5e1d8',
    borderColor: '#e5e1d8',
    hoverColor: 'rgba(29, 66, 112, 0.04)',
    borderRadius: '8px',
    borderRadiusSmall: '6px',
    fontSize: '14px',
    fontSizeMedium: '14px',
    heightMedium: '36px',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    fontFamilyMono: 'JetBrains Mono, Fira Code, Consolas, monospace',
  },
  Layout: {
    color: '#faf9f6',
    siderColor: '#f3f0e8',
    headerColor: '#faf9f6',
  },
  Menu: {
    itemTextColorActive: '#1d4270',
    itemTextColorActiveHover: '#122c4d',
    itemTextColorChildActive: '#1d4270',
    itemIconColorActive: '#1d4270',
    itemIconColorActiveHover: '#122c4d',
    itemColorActive: 'rgba(29, 66, 112, 0.06)',
    itemColorActiveHover: 'rgba(29, 66, 112, 0.1)',
    arrowColorActive: '#1d4270',
  },
  Button: {
    textColorPrimary: '#ffffff',
    colorPrimary: '#1d4270',
    colorHoverPrimary: '#122c4d',
    colorPressedPrimary: '#0a1a2e',
  },
  Input: {
    color: '#ffffff',
    colorFocus: '#ffffff',
    border: '1px solid #e5e1d8',
    borderHover: '1px solid #8293a6',
    borderFocus: '1px solid #1d4270',
    borderDisabled: '1px solid #eeebdf',
    groupLabelBorder: '1px solid #e5e1d8',
    placeholderColor: '#949089',
    caretColor: '#2d2c2a',
  },
  InternalSelection: {
    border: '1px solid #e5e1d8',
    borderHover: '1px solid #8293a6',
    borderActive: '1px solid #1d4270',
    borderFocus: '1px solid #1d4270',
  },
  Card: {
    color: '#ffffff',
    borderColor: '#e5e1d8',
  },
  Modal: {
    color: '#ffffff',
  },
  Tag: {
    borderRadius: '6px',
  },
}

export const darkThemeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#e0d4c3',
    primaryColorHover: '#f4ebd5',
    primaryColorPressed: '#ffffff',
    primaryColorSuppl: '#e0d4c3',
    bodyColor: '#050811',
    cardColor: '#0c101d',
    modalColor: '#0c101d',
    popoverColor: '#0c101d',
    tableColor: '#0c101d',
    inputColor: '#070a14',
    actionColor: '#0a0d18',
    textColorBase: '#f3f0e8',
    textColor1: '#f3f0e8',
    textColor2: '#b8c6dc',
    textColor3: '#6e7d9b',
    dividerColor: '#17223b',
    borderColor: '#17223b',
    hoverColor: 'rgba(224, 212, 195, 0.06)',
    borderRadius: '8px',
    borderRadiusSmall: '6px',
    fontSize: '14px',
    fontSizeMedium: '14px',
    heightMedium: '36px',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    fontFamilyMono: 'JetBrains Mono, Fira Code, Consolas, monospace',
  },
  Layout: {
    color: '#050811',
    siderColor: '#020408',
    headerColor: '#050811',
  },
  Menu: {
    itemTextColorActive: '#e0d4c3',
    itemTextColorActiveHover: '#e0d4c3',
    itemTextColorChildActive: '#e0d4c3',
    itemIconColorActive: '#e0d4c3',
    itemIconColorActiveHover: '#ffffff',
    itemColorActive: 'rgba(224, 212, 195, 0.08)',
    itemColorActiveHover: 'rgba(224, 212, 195, 0.12)',
    arrowColorActive: '#e0d4c3',
  },
  Button: {
    textColorPrimary: '#050811',
    colorPrimary: '#e0d4c3',
    colorHoverPrimary: '#f4ebd5',
    colorPressedPrimary: '#ffffff',
  },
  Input: {
    color: '#070a14',
    colorFocus: '#070a14',
    border: '1px solid #17223b',
    borderHover: '1px solid #687693',
    borderFocus: '1px solid #e0d4c3',
    borderDisabled: '1px solid #10182b',
    groupLabelBorder: '1px solid #17223b',
    placeholderColor: '#6e7d9b',
    caretColor: '#f3f0e8',
  },
  InternalSelection: {
    border: '1px solid #17223b',
    borderHover: '1px solid #687693',
    borderActive: '1px solid #e0d4c3',
    borderFocus: '1px solid #e0d4c3',
  },
  Card: {
    color: '#0c101d',
    borderColor: '#17223b',
  },
  Modal: {
    color: '#0c101d',
  },
  Tag: {
    borderRadius: '6px',
  },
  Switch: {
    railColor: '#17223b',
    railColorActive: '#66bb6a',
    loadingColor: '#e0d4c3',
    opacityDisabled: 0.4,
  },
}

export function getThemeOverrides(isDark: boolean, isComic?: boolean): GlobalThemeOverrides {
  const base = isDark ? darkThemeOverrides : lightThemeOverrides
  if (!isComic) return base
  const comicFont = "'Comic Neue', 'ZCOOL KuaiLe', 'Zen Maru Gothic', 'Gaegu', cursive, sans-serif"
  return {
    ...base,
    common: {
      ...base.common!,
      fontFamily: comicFont,
    },
  }
}
