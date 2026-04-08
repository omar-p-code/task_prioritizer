import { NavLink } from 'react-router-dom';
import { icons } from '../../constants';

const navItems = [
  { path: '/dashboard', label: 'Home', icon: icons.home },
  { path: '/today', label: 'Day', icon: icons.calender },
  { path: '/tasks', label: 'Tasks', icon: icons.tasks },
  { path: '/matrix', label: 'Matrix', icon: icons.matrix },
  { path: '/assistant', label: 'Assistant', icon: icons.ai },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center border-x gap-1 px-3 transition-all ${isActive
                ? 'text-accent-primary border-accent-primary'
                : 'text-text-muted active:text-text-secondary active:border-text-secondary border-transparent'
              }`
            }
          >
            <span className="text-2xl"><item.icon /></span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}