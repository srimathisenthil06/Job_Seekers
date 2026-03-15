import {
  LayoutDashboard, Briefcase, FileText, Users, BarChart3, UserCircle, Search, PlusCircle, ClipboardList,
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/hooks/useAuth';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from '@/components/ui/sidebar';

const applicantItems = [
  { title: 'Overview', url: '/dashboard', icon: LayoutDashboard },
  { title: 'My Profile', url: '/dashboard/profile', icon: UserCircle },
  { title: 'Browse Jobs', url: '/dashboard/jobs', icon: Search },
  { title: 'My Applications', url: '/dashboard/applications', icon: FileText },
];

const recruiterItems = [
  { title: 'Overview', url: '/recruiter', icon: LayoutDashboard },
  { title: 'Post Job', url: '/recruiter/post-job', icon: PlusCircle },
  { title: 'My Jobs', url: '/recruiter/jobs', icon: Briefcase },
  { title: 'Applicants', url: '/recruiter/applicants', icon: Users },
];

const adminItems = [
  { title: 'Overview', url: '/admin', icon: LayoutDashboard },
  { title: 'Manage Users', url: '/admin/users', icon: Users },
  { title: 'Manage Jobs', url: '/admin/jobs', icon: Briefcase },
  { title: 'Reports', url: '/admin/reports', icon: BarChart3 },
];

export function AppSidebar() {
  const { role } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  const items = role === 'admin' ? adminItems : role === 'recruiter' ? recruiterItems : applicantItems;
  const label = role === 'admin' ? 'Administration' : role === 'recruiter' ? 'Recruitment' : 'Job Seeker';

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent>
        <div className="p-4 flex items-center justify-center">
          {!collapsed && <span className="font-heading font-bold text-lg text-sidebar-foreground">JobSeekers</span>}
          {collapsed && <span className="font-heading font-bold text-sm text-sidebar-foreground">JS</span>}
        </div>
        <SidebarGroup>
          <SidebarGroupLabel>{label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent/50" activeClassName="bg-sidebar-accent text-sidebar-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
