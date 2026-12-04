import {
  BellOutlined,
  GlobalOutlined,
  MoonOutlined,
  SettingOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Button, Input, Menu, Space, Tooltip } from 'antd'
import type { MenuProps } from 'antd'
import { useThemeMode } from '../lib/theme'

const NAV_ITEMS: MenuProps['items'] = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'terminales', label: 'Terminales' },
  { key: 'operaciones', label: 'Operaciones' },
  { key: 'soporte', label: 'Soporte' },
  { key: 'configuracion', label: 'Configuración' },
  { key: 'pbl', label: 'PBL' },
]

function PayLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 5.5c-5.8 0-10.5 4.7-10.5 10.5S10.2 26.5 16 26.5c4.6 0 8.5-3 9.9-7.1"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M16 11.5c-2.5 0-4.5 2-4.5 4.5s2 4.5 4.5 4.5 4.5-2 4.5-4.5"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function AppHeader() {
  const { mode, toggleMode } = useThemeMode()
  const themeLabel = mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
  /* v1.21 (payco#784): el tooltip explica la accion con el patron «Click
     para ...»; el aria-label se queda como estaba. */
  const themeTooltip = `Click para ${themeLabel.charAt(0).toLowerCase()}${themeLabel.slice(1)}`

  return (
    <header className="app-header">
      <div className="app-header__top">
        <a className="app-logo" href="#/" aria-label="Inicio">
          <PayLogo />
        </a>
        <span className="app-company">Nombre de mi empresa</span>
        <Input.Search className="app-search" placeholder="Buscar ..." />
        <Space size={20} className="app-header__icons">
          <GlobalOutlined aria-label="Idioma" />
          <BellOutlined aria-label="Avisos" />
          <SettingOutlined aria-label="Ajustes" />
          <Tooltip title={themeTooltip}>
            <Button
              type="text"
              size="small"
              className="app-header__theme"
              aria-label={themeLabel}
              icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleMode}
            />
          </Tooltip>
          <UserOutlined aria-label="Cuenta" />
        </Space>
      </div>
      <Menu
        mode="horizontal"
        selectedKeys={['pbl']}
        items={NAV_ITEMS}
        className="app-nav"
      />
    </header>
  )
}
