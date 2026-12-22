import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Layout, Button, Avatar, useTheme } from '@dangbt/pro-ui'
import { LayoutDashboard, User, Moon, Sun, LogOut } from 'lucide-react'

const nav = [
  { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={16} /> },
  { label: 'Profile', href: '/profile', icon: <User size={16} /> },
]

export function AppLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()

  return (
    <Layout>
      <Layout.Sider>
        <Layout.Nav>
          <Layout.Nav.Group label="Main">
            {nav.map((item) => (
              <Layout.Nav.Item
                key={item.href}
                icon={item.icon}
                label={item.label}
                active={location.pathname === item.href}
                onClick={() => navigate(item.href)}
              />
            ))}
          </Layout.Nav.Group>
        </Layout.Nav>
      </Layout.Sider>
      <Layout.Body>
        <Layout.Header>
          <span className="font-bold text-primary text-lg">MyApp</span>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onPress={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
            <Avatar name="Admin User" size="sm" />
            <Button variant="ghost" size="sm" onPress={() => navigate('/login')}>
              <LogOut size={16} />
            </Button>
          </div>
        </Layout.Header>
        <Layout.Content>
          <Outlet />
        </Layout.Content>
      </Layout.Body>
    </Layout>
  )
}
