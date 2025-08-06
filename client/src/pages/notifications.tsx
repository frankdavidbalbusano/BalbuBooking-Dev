import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, Calendar, Check, CheckCheck } from "lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "appointment_created" | "appointment_confirmed" | "appointment_cancelled" | "general";
  relatedId?: string;
  isRead: boolean;
  sentViaSms: boolean;
  creadoEn: string;
}

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const sessionId = localStorage.getItem('sessionId');
        const response = await fetch('/api/notifications', {
          headers: {
            'X-Session-Id': sessionId || ''
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchNotifications();
    }
  }, [user]);

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'X-Session-Id': sessionId || ''
        }
      });
      
      if (response.ok) {
        setNotifications(prev => prev.map(notif => 
          notif.id === notificationId ? { ...notif, isRead: true } : notif
        ));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await fetch('/api/notifications/read-all', {
        method: 'PATCH',
        headers: {
          'X-Session-Id': sessionId || ''
        }
      });
      
      if (response.ok) {
        setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "appointment_created":
      case "appointment_confirmed":
      case "appointment_cancelled":
        return <Calendar className="w-5 h-5 text-blue-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationColor = (type: string, isRead: boolean) => {
    const opacity = isRead ? "opacity-60" : "";
    switch (type) {
      case "appointment_created":
        return `bg-amber-50 border-amber-200 ${opacity}`;
      case "appointment_confirmed":
        return `bg-emerald-50 border-emerald-200 ${opacity}`;
      case "appointment_cancelled":
        return `bg-rose-50 border-rose-200 ${opacity}`;
      default:
        return `bg-slate-50 border-slate-200 ${opacity}`;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div className="pb-20">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <h1 className="font-semibold text-lg text-gray-900">Notificaciones</h1>
        </div>
        <div className="px-6 py-8 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-2">Cargando notificaciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pb-20">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="px-4 lg:px-6 py-4 max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl">
                <Bell className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Notificaciones</h1>
                <p className="text-sm text-slate-600">
                  {unreadCount > 0 
                    ? `${unreadCount} sin leer de ${notifications.length} total`
                    : `${notifications.length} notificaciones`
                  }
                </p>
              </div>
            </div>
            
            {unreadCount > 0 && (
              <Button 
                onClick={markAllAsRead}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                size="sm"
              >
                <CheckCheck className="w-4 h-4 mr-2" />
                Marcar todo como leído
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 lg:px-6 py-6 max-w-4xl mx-auto">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Bell className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Sin notificaciones</h3>
            <p className="text-slate-600 max-w-md mx-auto">
              Aquí aparecerán las notificaciones sobre tus citas y actividades importantes.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`group bg-white rounded-xl border transition-all duration-200 hover:shadow-md cursor-pointer ${
                  !notification.isRead 
                    ? 'border-blue-200 shadow-sm' 
                    : 'border-slate-200 opacity-75'
                }`}
                onClick={() => !notification.isRead && markAsRead(notification.id)}
              >
                <div className="p-4 lg:p-5">
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`p-2.5 rounded-xl ${
                        notification.type === 'appointment_created' ? 'bg-amber-100' :
                        notification.type === 'appointment_confirmed' ? 'bg-emerald-100' :
                        notification.type === 'appointment_cancelled' ? 'bg-rose-100' :
                        'bg-slate-100'
                      }`}>
                        <Calendar className={`w-4 h-4 ${
                          notification.type === 'appointment_created' ? 'text-amber-600' :
                          notification.type === 'appointment_confirmed' ? 'text-emerald-600' :
                          notification.type === 'appointment_cancelled' ? 'text-rose-600' :
                          'text-slate-600'
                        }`} />
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className={`font-semibold text-base mb-1 ${
                            !notification.isRead ? 'text-slate-900' : 'text-slate-600'
                          }`}>
                            {notification.title}
                          </h3>
                          <p className={`text-sm leading-relaxed mb-3 ${
                            !notification.isRead ? 'text-slate-700' : 'text-slate-500'
                          }`}>
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-medium text-slate-500">
                              {new Date(notification.creadoEn).toLocaleDateString('es-ES', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                            {notification.sentViaSms && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                📱 SMS
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-start gap-2">
                          {!notification.isRead && (
                            <>
                              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full mt-2"></div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markAsRead(notification.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 w-8 p-0"
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}