import {
  AlertCircle, Blend, Camera, CircleCheck, Contact, Eye, EyeOff, Heart, House,
  Images, Info, Lock, Mail, PanelsTopLeft, Search, TriangleAlert, User, UserRound, Users, Bell, X, Send, Trash2,
} from 'lucide-react';

const icons = {
  camera: Camera, user: User, mail: Mail, lock: Lock, warning: TriangleAlert,
  eye: Eye, 'eye-off': EyeOff, search: Search, home: House, users: Users,
  blend: Blend, contact: Contact, images: Images, heart: Heart, panels: PanelsTopLeft,
  success: CircleCheck, error: AlertCircle, info: Info, close: X,
  profile: UserRound, bell: Bell, send: Send, trash: Trash2,
};

export default function Icon({ name, size = 20, className = '', ...props }) {
  const Component = icons[name];
  if (!Component) return null;
  return <Component size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" className={`shrink-0 ${className}`} {...props} />;
}
