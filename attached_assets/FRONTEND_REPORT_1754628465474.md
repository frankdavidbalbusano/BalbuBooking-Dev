# Reporte Completo del Frontend - Balbu
### DOCUMENTACIÓN DETALLADA PARA REPLICACIÓN EXACTA

## 📱 Resumen General de la Aplicación

Balbu es una plataforma móvil de gestión de barberías con un diseño premium tipo Instagram/social media. La aplicación está optimizada para móviles con un diseño oscuro elegante y glassmorphism.

### 🎨 Diseño y Tema Visual EXACTO

**Variables CSS Premium (client/src/index.css):**
```css
/* Premium gradient backgrounds */
--premium-gradient: linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(31, 41, 55) 50%, rgb(0, 0, 0) 100%);
--premium-gradient-soft: linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(31, 41, 55, 0.95) 50%, rgba(0, 0, 0, 0.95) 100%);

/* Glassmorphism card backgrounds */
--glass-card: rgba(255, 255, 255, 0.1);
--glass-card-hover: rgba(255, 255, 255, 0.15);
--glass-border: rgba(255, 255, 255, 0.2);

/* Instagram-style post backgrounds */
--instagram-post-bg-dark: rgba(255, 255, 255, 0.05);
--instagram-post-border-dark: rgba(255, 255, 255, 0.1);
--instagram-post-hover-dark: rgba(255, 255, 255, 0.08);

/* Dark theme colors */
--bg-primary: #0a0d12;
--bg-secondary: #151922;
--bg-card: #1f2937;
--text-primary: #f8fafc;
--text-secondary: #cbd5e1;
--accent-blue: #3b82f6;
```

**Body styling EXACTO:**
```css
html, body {
  background: var(--premium-gradient) !important;
  margin: 0;
  padding: 0;
  min-height: 100vh;
  overflow-x: hidden;
  -webkit-appearance: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
```

## 🏗️ Estructura de Navegación

## 🧭 NAVEGACIÓN EXACTA

### Bottom Navigation (components/bottom-nav.tsx) - FLOTANTE Y AUTO-HIDE

**Comportamiento específico:**
- Posición: `fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999]`
- Scale: `scale-85` por defecto
- Auto-hide en scroll: `translate-y-full opacity-0` cuando se hace scroll hacia abajo
- Show en scroll up: `translate-y-0 opacity-100`
- Detección de scroll avanzada: window scroll, touch events, container scroll

**Styling CSS EXACTO:**
```css
.premium-nav-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.1);
  @apply rounded-full shadow-2xl;
  transition: all 0.3s ease;
}

.premium-nav-item {
  @apply p-3 rounded-full transition-all duration-300 ease-out;
  position: relative;
}

.premium-nav-item:hover {
  @apply scale-110;
  background: rgba(0, 0, 0, 0.05);
}

.premium-nav-active {
  background: rgba(0, 0, 0, 0.1);
  @apply scale-110;
}
```

**Iconos y estructura EXACTA:**
1. **Home** (Home icon) - `path: "/"` - `showForAll: true`
2. **Appointments** (Calendar icon) - `path: "/appointments"` - Solo autenticados
3. **Dashboard** (BarChart3 icon) - `path: "/dashboard"` - Solo barberos/dueños
4. **Chat** (MessageCircle icon) - `path: "/chat"` - Solo autenticados + badge rojo con contador
5. **Profile** (User icon) - `path: "/profile"` o `"/login"` - `showForAll: true`

**Badge de chat EXACTO:**
```jsx
{item.path === "/chat" && unreadCount > 0 && (
  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold px-1 border-2 border-white shadow-lg animate-pulse">
    {unreadCount > 9 ? "9+" : unreadCount}
  </span>
)}
```

**Responsive sizing:**
- 3 items o menos: `max-w-48`, iconos `w-7 h-7`
- 4 items: `max-w-64`, iconos `w-7 h-7`  
- 5 items: `max-w-80`, iconos `w-6 h-6`

### Top Navigation (components/top-navigation.tsx) - HEADER FIJO

**Layout EXACTO:**
```jsx
<div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
  {/* Left: Avatar (solo si está autenticado) */}
  <Avatar className="w-8 h-8 border-2 border-white/20">
    <AvatarImage src={user.profileImageUrl} />
    <AvatarFallback className="bg-white/20 text-white text-sm">
      <User className="w-4 h-4" />
    </AvatarFallback>
  </Avatar>
  
  {/* Center: Logo */}
  <h1 className="text-xl font-bold">Balbu</h1>
  
  {/* Right: Chat Icon con badge */}
  <ChatIcon unreadCount={3} />
</div>
```

### Chat Icon (components/chat-icon.tsx) - EXACTO

```jsx
<Button variant="ghost" size="sm" className="relative p-2 text-white hover:bg-blue-700">
  <MessageCircle className="w-6 h-6" />
  {unreadCount > 0 && (
    <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-[20px]">
      {unreadCount > 99 ? "99+" : unreadCount}
    </Badge>
  )}
</Button>
```

## 📄 PÁGINAS PRINCIPALES - DETALLES EXACTOS

### 🏠 HOME (`/pages/home.tsx`) - FEED PRINCIPAL ESTILO INSTAGRAM

**Estados según autenticación:**
- **SIN LOGEAR**: Muestra posts públicos + modal de auth requerida para acciones
- **LOGEADO**: Full funcionalidad + seguimiento de usuarios

**Layout principal EXACTO:**
```jsx
{/* Header con tabs */}
<div className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
  <Tabs value={activeTab} onValueChange={setActiveTab}>
    <TabsList className="grid w-full grid-cols-2">
      <TabsTrigger value="feed">Feed</TabsTrigger>
      <TabsTrigger value="nearby">Cerca de ti</TabsTrigger>
    </TabsList>
  </Tabs>
</div>

{/* Scroll container con infinite scroll */}
<div 
  ref={scrollContainerRef}
  className="flex-1 overflow-y-auto scrollbar-thin"
  onScroll={handleScroll}
>
  <div className="space-y-6 p-4 pb-24">
    {allPosts.map(post => (
      <PostCard key={post.id} post={post} onLike={handleLike} />
    ))}
  </div>
</div>
```

**Pull-to-refresh EXACTO:**
- Touch start tracking: `touchStartY.current`
- Pull distance visual: círculo que crece con `scale(${Math.min(pullDistance / 60, 1)})`
- Threshold: 60px para trigger refresh
- Estados: idle → pulling → refreshing → completing

**Infinite scroll behavior:**
- Trigger en 90% del scroll: `scrollPosition >= scrollHeight * 0.9`
- TanStack useInfiniteQuery con paginación
- Loading state al final: skeleton cards

**Floating action button (solo barberos/dueños):**
```jsx
{(user?.rol === "barbero" || user?.rol === "duenno") && (
  <Button 
    onClick={handleShareWork}
    className="fixed bottom-20 right-4 z-40 rounded-full w-14 h-14 shadow-2xl bg-primary hover:bg-primary/90"
  >
    <Plus className="w-6 h-6" />
  </Button>
)}
```

### 🔍 SEARCH (`/pages/search.tsx`) - BÚSQUEDA AVANZADA

**Header de búsqueda EXACTO:**
```jsx
<div className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 pb-4">
  <div className="relative">
    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
    <Input
      type="text"
      placeholder="Buscar barberos o negocios..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="pl-10 h-12 rounded-2xl bg-muted/20 border-muted text-foreground"
    />
  </div>
</div>
```

**Filtros exactos:**
```jsx
{/* Filtro de tipo */}
<div className="flex space-x-2 mb-4">
  {['all', 'businesses', 'barbers'].map(type => (
    <Button
      key={type}
      variant={searchType === type ? "default" : "outline"}
      size="sm"
      onClick={() => setSearchType(type)}
      className="rounded-full"
    >
      {type === 'all' ? 'Todos' : type === 'businesses' ? 'Negocios' : 'Barberos'}
    </Button>
  ))}
</div>

{/* Filtro servicio físico/domicilio */}
<div className="flex items-center space-x-4 mb-6">
  <div className="flex items-center space-x-2">
    <Switch
      id="service-type"
      checked={serviceType === 'domicilio'}
      onCheckedChange={(checked) => setServiceType(checked ? 'domicilio' : 'fisico')}
    />
    <Label htmlFor="service-type">Servicio a domicilio</Label>
  </div>
</div>
```

**Debounced search:**
- `useEffect` con timer de 500ms
- Estado `debouncedSearchTerm` separado del input
- Query enabled cuando `debouncedSearchTerm.length >= 2`

**Cards de resultados EXACTAS:**
```jsx
<Card className="overflow-hidden hover:shadow-lg transition-shadow">
  <div className="aspect-video relative">
    <img src={result.imagen || result.profileImageUrl} className="object-cover w-full h-full" />
    <Badge className="absolute top-2 right-2">
      {result.type === 'business' ? 'Negocio' : 'Barbero'}
    </Badge>
  </div>
  <CardContent className="p-4">
    <div className="flex justify-between items-start mb-2">
      <h3 className="font-semibold text-lg">{result.nombre || result.userName}</h3>
      {result.rating && (
        <div className="flex items-center">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="ml-1 text-sm">{result.rating}</span>
        </div>
      )}
    </div>
    
    {result.distance && (
      <div className="flex items-center text-muted-foreground mb-2">
        <MapPin className="w-4 h-4 mr-1" />
        <span className="text-sm">{result.distance.toFixed(1)} km</span>
      </div>
    )}
    
    <div className="flex space-x-2 mt-4">
      <Button size="sm" className="flex-1">Ver Perfil</Button>
      <Button size="sm" variant="outline">Reservar</Button>
    </div>
  </CardContent>
</Card>
```

**Geolocalización:**
- Solicita permiso automáticamente al cargar
- Estado `locationGranted` para mostrar resultados por distancia
- Fallback sin geolocalización funciona normalmente

### 📅 APPOINTMENTS (`/pages/appointments.tsx`) - CALENDARIO COMPLETO

**Tabs principales EXACTOS:**
```jsx
<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
  <TabsList className="grid w-full grid-cols-2 h-12 rounded-2xl bg-muted/20">
    <TabsTrigger value="calendar" className="rounded-xl">
      <Calendar className="w-4 h-4 mr-2" />
      Calendario
    </TabsTrigger>
    <TabsTrigger value="list" className="rounded-xl">Lista</TabsTrigger>
  </TabsList>
</Tabs>
```

**Vista Calendar - Timeline EXACTA:**
- Horas: 6:00 AM a 11:00 PM (slots cada 30 min)
- Generación: `for (let hour = 6; hour <= 23; hour++)`
- Slots: `"06:00", "06:30", "07:00", etc.`

```jsx
{/* Mini calendario superior */}
<div className="grid grid-cols-7 gap-1 mb-4">
  {getDaysInMonth().map(({ date, hasAppointments, hasPending, hasConfirmed }) => (
    <button
      key={date.toISOString()}
      onClick={() => setSelectedDate(date)}
      className={`h-10 text-sm rounded-lg transition-colors ${
        isSameDay(date, selectedDate) 
          ? 'bg-primary text-primary-foreground' 
          : 'hover:bg-muted'
      }`}
    >
      <div className="text-center">
        <div>{format(date, 'd')}</div>
        {hasAppointments && (
          <div className="flex justify-center space-x-1 mt-1">
            {hasPending && <div className="w-1 h-1 bg-yellow-500 rounded-full" />}
            {hasConfirmed && <div className="w-1 h-1 bg-green-500 rounded-full" />}
          </div>
        )}
      </div>
    </button>
  ))}
</div>

{/* Timeline de horas */}
<div className="space-y-2">
  {generateTimeSlots().map(timeSlot => {
    const slotAppointments = appointmentsForSelectedDate.filter(apt => 
      format(new Date(apt.fecha), 'HH:mm') === timeSlot
    );
    
    return (
      <div key={timeSlot} className="flex items-start space-x-4 py-2">
        <div className="w-16 text-sm text-muted-foreground font-medium shrink-0">
          {timeSlot}
        </div>
        <div className="flex-1">
          {slotAppointments.length > 0 ? (
            slotAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          ) : (
            <div className="h-12 border-l-2 border-muted opacity-30" />
          )}
        </div>
      </div>
    );
  })}
</div>
```

**Estados de citas EXACTOS:**
```jsx
const getStatusBadge = (estado: string) => {
  switch (estado) {
    case "pendiente":
      return <Badge className="bg-yellow-500 text-white">Pendiente</Badge>;
    case "confirmada":
    case "próxima":
      return <Badge className="bg-green-500 text-white">Confirmada</Badge>;
    case "completada":
      return <Badge className="bg-blue-500 text-white">Completada</Badge>;
    case "cancelada":
      return <Badge className="bg-red-500 text-white">Cancelada</Badge>;
    default:
      return <Badge variant="secondary">{estado}</Badge>;
  }
};
```

**Appointment Card EXACTA:**
```jsx
<Card className="mb-2 border-l-4 border-l-primary">
  <CardContent className="p-4">
    <div className="flex justify-between items-start mb-2">
      <div>
        <h4 className="font-semibold">{appointment.serviceName}</h4>
        <p className="text-sm text-muted-foreground">
          {appointment.userRole === 'barber' 
            ? appointment.clientName 
            : appointment.barberName}
        </p>
      </div>
      {getStatusBadge(appointment.estado)}
    </div>
    
    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
      <div className="flex items-center">
        <Clock className="w-4 h-4 mr-1" />
        {format(new Date(appointment.fecha), 'HH:mm')}
      </div>
      <div className="flex items-center">
        <DollarSign className="w-4 h-4 mr-1" />
        ${appointment.totalPrice}
      </div>
    </div>
    
    {appointment.estado === "pendiente" && appointment.userRole === 'barber' && (
      <div className="flex space-x-2 mt-3">
        <Button 
          size="sm" 
          onClick={() => handleConfirmAppointment(appointment.id)}
          className="bg-green-500 hover:bg-green-600"
        >
          <Check className="w-4 h-4 mr-1" />
          Confirmar
        </Button>
        <Button 
          size="sm" 
          variant="destructive"
          onClick={() => handleRejectAppointment(appointment.id)}
        >
          <X className="w-4 h-4 mr-1" />
          Rechazar
        </Button>
      </div>
    )}
  </CardContent>
</Card>
```

**Real-time updates:**
- WebSocket connection check: `useWebSocket()`
- Polling cada 3 segundos cuando conectado
- Auto-refresh en acciones (confirmar/rechazar)

### 📊 DASHBOARD (`/pages/dashboard.tsx`) - PANEL ADMINISTRATIVO

**Restricción de acceso:**
```jsx
// Redirect si no es barbero o dueño
if (!isAuthenticated || user?.rol === "cliente") {
  setLocation("/");
  return null;
}
```

**Header con stats sociales EXACTO:**
```jsx
<div className="bg-gradient-to-r from-gray-800 to-gray-900 pt-12 pb-8">
  <div className="px-6">
    <div className="flex items-center space-x-4 mb-6">
      <Avatar className="w-20 h-20 border-4 border-white/20">
        <AvatarImage src={user?.profileImageUrl} />
        <AvatarFallback className="bg-white/20 text-white text-lg">
          <User className="w-8 h-8" />
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 text-white">
        <h1 className="text-2xl font-bold">{user?.nombre}</h1>
        <p className="text-white/80">{user?.email}</p>
        
        <div className="flex space-x-6 mt-3">
          <button 
            onClick={() => setShowFollowersModal(true)}
            className="text-center"
          >
            <div className="text-xl font-bold">{followers?.length || 0}</div>
            <div className="text-sm text-white/80">Seguidores</div>
          </button>
          
          <button 
            onClick={() => setShowFollowingModal(true)}
            className="text-center"
          >
            <div className="text-xl font-bold">{following?.length || 0}</div>
            <div className="text-sm text-white/80">Siguiendo</div>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
```

**Cards de métricas EXACTAS:**
```jsx
<div className="grid grid-cols-2 gap-4 p-6">
  <Card className="metric-card">
    <CardContent className="p-6">
      <div className="flex items-center space-x-3">
        <Calendar className="w-8 h-8 text-primary" />
        <div>
          <p className="text-2xl font-bold">{appointments?.length || 0}</p>
          <p className="text-sm text-muted-foreground">Citas Totales</p>
        </div>
      </div>
    </CardContent>
  </Card>
  
  <Card className="metric-card">
    <CardContent className="p-6">
      <div className="flex items-center space-x-3">
        <DollarSign className="w-8 h-8 text-green-500" />
        <div>
          <p className="text-2xl font-bold">
            ${appointments?.reduce((sum, apt) => sum + (apt.totalPrice || 0), 0) || 0}
          </p>
          <p className="text-sm text-muted-foreground">Ingresos</p>
        </div>
      </div>
    </CardContent>
  </Card>
  
  <Card className="metric-card">
    <CardContent className="p-6">
      <div className="flex items-center space-x-3">
        <Users className="w-8 h-8 text-blue-500" />
        <div>
          <p className="text-2xl font-bold">{userProfile?.followersCount || 0}</p>
          <p className="text-sm text-muted-foreground">Seguidores</p>
        </div>
      </div>
    </CardContent>
  </Card>
  
  <Card className="metric-card">
    <CardContent className="p-6">
      <div className="flex items-center space-x-3">
        <Star className="w-8 h-8 text-yellow-500" />
        <div>
          <p className="text-2xl font-bold">{userProfile?.rating || "5.0"}</p>
          <p className="text-sm text-muted-foreground">Rating</p>
        </div>
      </div>
    </CardContent>
  </Card>
</div>
```

**Grid de posts propios:**
```jsx
<div className="p-6">
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-xl font-semibold">Mis Publicaciones</h2>
    <Button 
      onClick={() => setLocation("/my-feed")}
      variant="outline" 
      size="sm"
    >
      <Grid3X3 className="w-4 h-4 mr-2" />
      Ver Grid
    </Button>
  </div>
  
  <MyFeedGrid userId={user?.id} />
</div>
```

**Acciones rápidas:**
```jsx
<div className="grid grid-cols-2 gap-4 p-6">
  <Button 
    onClick={() => setLocation("/business-management")}
    className="h-16 flex-col space-y-2"
  >
    <Building className="w-6 h-6" />
    <span>Gestionar Negocio</span>
  </Button>
  
  <Button 
    onClick={() => setLocation("/services-management")}
    className="h-16 flex-col space-y-2"
    variant="outline"
  >
    <Scissors className="w-6 h-6" />
    <span>Servicios</span>
  </Button>
</div>
```

### 👤 PROFILE (`/pages/profile-new.tsx`) - PERFIL Y CONFIGURACIONES

**Header con degradado rojo EXACTO:**
```jsx
<div className="bg-gradient-to-r from-red-600 to-red-700 pt-12 pb-8">
  <div className="px-6 text-center">
    <Avatar className="w-32 h-32 mx-auto mb-4 border-4 border-white/30">
      <AvatarImage src={user?.profileImageUrl} />
      <AvatarFallback className="bg-white/20 text-white text-3xl">
        <User className="w-16 h-16" />
      </AvatarFallback>
    </Avatar>
    
    <h1 className="text-2xl font-bold text-white mb-1">{user?.nombre}</h1>
    <p className="text-white/80 mb-2">{user?.email}</p>
    
    {/* Badge de rol */}
    <div className="inline-flex items-center space-x-2 mb-4">
      {user?.rol === "duenno" && (
        <Badge className="badge-shop-owner">
          <Crown className="w-4 h-4 mr-1" />
          Dueño
        </Badge>
      )}
      {user?.rol === "barbero" && (
        <Badge className="badge-barber">
          <Scissors className="w-4 h-4 mr-1" />
          Barbero
        </Badge>
      )}
    </div>
    
    {/* Stats sociales */}
    <div className="flex justify-center space-x-8">
      <button 
        onClick={() => setShowFollowersModal(true)}
        className="text-center"
      >
        <div className="text-xl font-bold text-white">{followers?.length || 0}</div>
        <div className="text-sm text-white/80">Seguidores</div>
      </button>
      
      <button 
        onClick={() => setShowFollowingModal(true)}
        className="text-center"
      >
        <div className="text-xl font-bold text-white">{following?.length || 0}</div>
        <div className="text-sm text-white/80">Siguiendo</div>
      </button>
    </div>
  </div>
</div>
```

**Secciones del perfil EXACTAS:**
```jsx
<div className="p-6 pb-24 space-y-6">
  {/* Información del negocio (solo barberos/dueños) */}
  {(user?.rol === "barbero" || user?.rol === "duenno") && userBusiness && (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          <Building className="w-12 h-12 text-primary" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{userBusiness.nombre}</h3>
            <p className="text-sm text-muted-foreground">{userBusiness.direccion}</p>
          </div>
          <Button 
            onClick={() => setLocation("/business-management")}
            variant="outline" 
            size="sm"
          >
            <Edit3 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )}
  
  {/* Configuraciones */}
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center">
        <Settings className="w-5 h-5 mr-2" />
        Configuraciones
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      {/* Tema */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          <span>Tema oscuro</span>
        </div>
        <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
      </div>
      
      {/* Idioma */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Globe className="w-5 h-5" />
          <span>Idioma</span>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
        >
          {language === 'es' ? 'ES' : 'EN'}
        </Button>
      </div>
    </CardContent>
  </Card>
  
  {/* Opciones de cuenta */}
  <Card>
    <CardContent className="p-0">
      <div className="space-y-1">
        <button
          onClick={() => setLocation("/edit-profile")}
          className="w-full flex items-center space-x-3 px-6 py-4 hover:bg-muted transition-colors"
        >
          <Edit3 className="w-5 h-5 text-muted-foreground" />
          <span>Editar Perfil</span>
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
        </button>
        
        <button
          onClick={() => setLocation("/change-password")}
          className="w-full flex items-center space-x-3 px-6 py-4 hover:bg-muted transition-colors"
        >
          <Lock className="w-5 h-5 text-muted-foreground" />
          <span>Cambiar Contraseña</span>
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
        </button>
        
        <button
          onClick={() => setLocation("/notifications")}
          className="w-full flex items-center space-x-3 px-6 py-4 hover:bg-muted transition-colors"
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span>Notificaciones</span>
          <ChevronRight className="w-4 h-4 ml-auto text-muted-foreground" />
        </button>
      </div>
    </CardContent>
  </Card>
</div>
```

**Modal de configuraciones avanzadas:**
```jsx
<Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
  <DialogContent className="w-80 p-0">
    <DialogHeader className="p-6 pb-0">
      <DialogTitle>Configuraciones</DialogTitle>
    </DialogHeader>
    
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <span>Notificaciones push</span>
        <Switch />
      </div>
      
      <div className="flex items-center justify-between">
        <span>Perfil privado</span>
        <Switch />
      </div>
    </div>
  </DialogContent>
</Dialog>
```

## 🎮 PÁGINAS SECUNDARIAS EXACTAS

### 💬 CHAT (`/pages/chat.tsx`) - MENSAJERÍA COMPLETA

**Tabs principales EXACTOS:**
```jsx
<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
  <TabsList className="grid w-full grid-cols-2">
    <TabsTrigger value="conversations">Conversaciones</TabsTrigger>
    <TabsTrigger value="requests" className="relative">
      Solicitudes
      {requests.length > 0 && (
        <Badge className="ml-2 h-5 w-5 p-0 text-xs bg-red-500">
          {requests.length}
        </Badge>
      )}
    </TabsTrigger>
  </TabsList>
</Tabs>
```

**SwipeableCard component para delete:**
```jsx
function SwipeableCard({ children, onDelete, isDeleting = false }) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    setIsDragging(true);
  };
  
  const handleTouchMove = (e) => {
    if (!isDragging) return;
    currentX.current = e.touches[0].clientX;
    const diffX = currentX.current - startX.current;
    
    // Solo swipe hacia la izquierda (negative values)
    if (diffX < 0) {
      setDragX(Math.max(diffX, -120)); // Max swipe 120px
    }
  };
  
  return (
    <div
      className="relative overflow-hidden touch-pan-y"
      style={{
        transform: `translateX(${dragX}px)`,
        transition: isDragging ? 'none' : 'transform 0.3s ease'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {children}
      
      {/* Delete button revealed on swipe */}
      <Button
        onClick={onDelete}
        disabled={isDeleting}
        className="absolute right-0 top-0 h-full w-20 bg-red-500 hover:bg-red-600 rounded-none"
        style={{
          transform: `translateX(${120 + dragX}px)`,
          opacity: Math.min(Math.abs(dragX) / 60, 1)
        }}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
```

**Chat room card EXACTA:**
```jsx
<SwipeableCard
  onDelete={() => handleDeleteConversation(room.id)}
  isDeleting={deletingConversations.has(room.id)}
>
  <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
    <CardContent className="p-4">
      <div className="flex items-center space-x-3">
        <Avatar className="w-12 h-12">
          <AvatarImage src={room.partnerAvatar} />
          <AvatarFallback>
            <User className="w-6 h-6" />
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold truncate">{room.partnerName}</h3>
            <span className="text-xs text-muted-foreground">
              {format(new Date(room.lastMessageTime), 'HH:mm')}
            </span>
          </div>
          
          <p className="text-sm text-muted-foreground truncate">
            {room.lastMessage}
          </p>
          
          <div className="flex items-center justify-between mt-2">
            <Badge variant={room.partnerRole === 'barbero' ? 'default' : 'secondary'}>
              {room.partnerRole === 'barbero' ? 'Barbero' : 
               room.partnerRole === 'duenno' ? 'Dueño' : 'Cliente'}
            </Badge>
            
            {room.unreadCount > 0 && (
              <Badge variant="destructive" className="h-5 w-5 p-0 text-xs">
                {room.unreadCount > 9 ? '9+' : room.unreadCount}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</SwipeableCard>
```

### ✍️ CREATE POST (`/pages/create-post.tsx`) - CREACIÓN DE CONTENIDO

**Restricción de acceso:**
```jsx
// Solo barberos y dueños pueden crear posts
if (!user || (user.rol !== "barbero" && user.rol !== "duenno")) {
  setLocation("/");
  return null;
}
```

**Layout principal EXACTO:**
```jsx
<div className="min-h-screen bg-black">
  {/* Header con degradado */}
  <div className="bg-gradient-to-r from-blue-600 to-purple-600 pt-12 pb-6">
    <div className="px-6">
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="p-2 text-white hover:bg-white/20 rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="text-2xl font-bold text-white">Crear Post</h1>
        <div className="w-10" /> {/* Spacer */}
      </div>
    </div>
  </div>

  {/* Form */}
  <div className="p-6">
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Avatar y info usuario */}
      <div className="flex items-center space-x-3 mb-4">
        <Avatar className="w-12 h-12">
          <AvatarImage src={user?.profileImageUrl} />
          <AvatarFallback className="bg-muted">
            <User className="w-6 h-6" />
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold text-white">{user?.nombre}</h3>
          <p className="text-sm text-gray-400">Compartir trabajo</p>
        </div>
      </div>

      {/* Textarea */}
      <Textarea
        placeholder="¿Qué trabajo has realizado hoy?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="min-h-32 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl"
        rows={4}
      />

      {/* Image selector */}
      <div className="space-y-4">
        <label className="block">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          <div className="border-2 border-dashed border-white/30 rounded-xl p-6 text-center hover:border-white/50 transition-colors cursor-pointer">
            <Camera className="w-8 h-8 text-white/60 mx-auto mb-2" />
            <p className="text-white/80">Toca para agregar una imagen</p>
            <p className="text-sm text-white/60">Máximo 3 imágenes</p>
          </div>
        </label>

        {/* Image preview */}
        {imagePreview && (
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full h-64 object-cover rounded-xl"
            />
            <Button
              type="button"
              onClick={() => {
                setSelectedImage(null);
                setImagePreview(null);
              }}
              className="absolute top-2 right-2 rounded-full w-8 h-8 p-0 bg-black/50 hover:bg-black/70"
            >
              ×
            </Button>
          </div>
        )}
      </div>

      {/* Submit button */}
      <Button
        type="submit"
        disabled={!content.trim() || isSubmitting}
        className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-3 rounded-xl"
      >
        {isSubmitting ? "Publicando..." : "Publicar"}
      </Button>
    </form>
  </div>
</div>
```

**Progress y success overlays:**
```jsx
{/* Upload progress overlay */}
{isSubmitting && uploadProgress > 0 && (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 text-center">
      <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-gray-800">Publicando... {uploadProgress}%</p>
    </div>
  </div>
)}

{/* Success overlay */}
{showSuccess && (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 text-center">
      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
        <Check className="w-8 h-8 text-white" />
      </div>
      <p className="text-gray-800 font-semibold">¡Post publicado!</p>
    </div>
  </div>
)}
```

### 🔔 NOTIFICATIONS (`/pages/notifications.tsx`) - CENTRO DE NOTIFICACIONES

**Layout principal EXACTO:**
```jsx
<div className="min-h-screen bg-background">
  {/* Header */}
  <div className="bg-primary text-primary-foreground p-4">
    <div className="flex items-center justify-between">
      <h1 className="text-xl font-bold">Notificaciones</h1>
      <Button
        onClick={markAllAsRead}
        variant="ghost"
        size="sm"
        className="text-primary-foreground hover:bg-primary-foreground/20"
      >
        <CheckCheck className="w-4 h-4 mr-2" />
        Marcar todas
      </Button>
    </div>
  </div>

  {/* Lista de notificaciones */}
  <div className="p-4 space-y-3">
    {loading ? (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    ) : notifications.length === 0 ? (
      <div className="text-center py-12">
        <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No tienes notificaciones</p>
      </div>
    ) : (
      notifications.map(notification => (
        <Card 
          key={notification.id}
          className={`cursor-pointer transition-colors ${
            !notification.isRead ? 'bg-primary/5 border-primary/20' : ''
          }`}
          onClick={() => markAsRead(notification.id)}
        >
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <div className="shrink-0">
                {getNotificationIcon(notification.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className={`font-medium mb-1 ${
                  !notification.isRead ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                  {notification.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  {notification.message}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(notification.creadoEn), 'dd/MM/yyyy HH:mm')}
                  </span>
                  
                  <div className="flex items-center space-x-2">
                    {notification.sentViaSms && (
                      <Badge variant="outline" className="text-xs">
                        SMS
                      </Badge>
                    )}
                    
                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))
    )}
  </div>
</div>
```

**Iconos por tipo EXACTOS:**
```jsx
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
      return `bg-blue-100 text-blue-800 ${opacity}`;
    case "appointment_confirmed":
      return `bg-green-100 text-green-800 ${opacity}`;
    case "appointment_cancelled":
      return `bg-red-100 text-red-800 ${opacity}`;
    default:
      return `bg-gray-100 text-gray-800 ${opacity}`;
  }
};
```

## 🧩 COMPONENTES CLAVE - DETALLES EXACTOS

### 📱 POST CARD (`/components/post-card.tsx`) - ESTILO INSTAGRAM EXACTO

**Estructura principal:**
```jsx
<div className="instagram-post-card cursor-pointer overflow-hidden relative">
  <CardContent className="p-0">
    {/* Header */}
    <div className="flex items-center justify-between p-4 pb-3">
      <div className="flex items-center space-x-3">
        <Avatar className="w-12 h-12 premium-avatar cursor-pointer">
          <AvatarImage src={post.userAvatar} className="object-cover" />
          <AvatarFallback className="bg-muted">
            <User className="w-5 h-5 text-muted-foreground" />
          </AvatarFallback>
        </Avatar>
        
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="font-semibold text-foreground text-base cursor-pointer hover:text-primary transition-colors">
              {post.userName}
            </h3>
            
            {/* Follow Button - Solo para clientes viendo barberos/dueños */}
            {canFollow && !isOwnPost && onFollow && (
              <Button
                variant={isFollowing ? "secondary" : "default"}
                size="sm"
                className="ml-2 h-6 px-3 text-xs"
              >
                {isFollowing ? "Siguiendo" : "Seguir"}
              </Button>
            )}
          </div>
          
          {post.businessName && (
            <p className="text-sm text-muted-foreground">{post.businessName}</p>
          )}
          
          <p className="text-sm text-muted-foreground">
            {formatDistanceToNow(new Date(post.createdAt), { 
              addSuffix: true, 
              locale: es 
            })}
          </p>
        </div>
      </div>
      
      {/* Options Button */}
      <Button
        variant="ghost"
        size="sm"
        className="w-8 h-8 p-0 text-muted-foreground hover:text-foreground premium-button"
      >
        <MoreHorizontal className="w-4 h-4" />
      </Button>
    </div>
</CardContent>
```

**CSS del post card EXACTO:**
```css
.instagram-post-card {
  @apply bg-card rounded-3xl shadow-lg border border-border;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease-in-out;
}

.instagram-post-card:hover {
  @apply shadow-xl;
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.08);
}
```

**Imágenes EXACTAS (máximo 3):**
```jsx
{/* Content */}
<div className="px-4 pb-3">
  <p className="text-foreground mb-3 leading-relaxed">{post.content}</p>
  
  {/* Images - Maximum 3 */}
  {displayImages.length > 0 && (
    <div className={`grid gap-2 mb-3 ${
      displayImages.length === 1 ? 'grid-cols-1' :
      displayImages.length === 2 ? 'grid-cols-2' :
      'grid-cols-2'
    }`}>
      {displayImages.map((imageUrl, index) => (
        <div 
          key={index}
          className={`relative rounded-2xl overflow-hidden ${
            displayImages.length === 3 && index === 0 ? 'row-span-2' : 'aspect-square'
          }`}
        >
          <img
            src={imageUrl}
            alt={`Post image ${index + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300"
            style={{ opacity: imagesLoaded[index] ? 1 : 0 }}
            onLoad={() => {
              setImagesLoaded(prev => {
                const newLoaded = [...prev];
                newLoaded[index] = true;
                return newLoaded;
              });
            }}
          />
          
          {/* Loading placeholder */}
          {!imagesLoaded[index] && (
            <div className="absolute inset-0 bg-muted animate-pulse rounded-2xl" />
          )}
        </div>
      ))}
    </div>
  )}
</div>
```

**Action buttons EXACTOS:**
```jsx
{/* Actions */}
<div className="px-4 pb-4">
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center space-x-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleLike}
        className="p-0 text-muted-foreground hover:text-foreground premium-button"
      >
        <Heart className={`w-6 h-6 ${post.isLiked ? 'fill-red-500 text-red-500' : ''}`} />
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={handleComment}
        className="p-0 text-muted-foreground hover:text-foreground premium-button"
      >
        <MessageCircle className="w-6 h-6" />
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={handleShare}
        className="p-0 text-muted-foreground hover:text-foreground premium-button"
      >
        <Share className="w-6 h-6" />
      </Button>
    </div>
  </div>
  
  {/* Stats */}
  <div className="space-y-1 text-sm">
    {post.likesCount > 0 && (
      <p className="font-semibold">
        {post.likesCount} {post.likesCount === 1 ? 'me gusta' : 'me gusta'}
      </p>
    )}
    
    {post.commentsCount > 0 && (
      <button 
        onClick={handleComment}
        className="text-muted-foreground hover:text-foreground"
      >
        Ver los {post.commentsCount} comentarios
      </button>
    )}
  </div>
</div>
```

**Modal de opciones EXACTO:**
```jsx
<DialogContent className="w-80 p-0 premium-post-card border-border">
  <div className="p-6 pt-[21px] pb-[21px]">
    <div className="text-center mb-6">
      <h3 className="text-[20px] text-[#ffffff] font-medium">Opciones del Post</h3>
    </div>
    
    <div className="space-y-1">
      {isOwnPost ? (
        <>
          {/* Edit Post */}
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button">
            <Edit className="w-5 h-5 text-primary" />
            <span className="text-primary font-medium">Editar Post</span>
          </button>
          
          {/* Delete Post */}
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button">
            <Trash2 className="w-5 h-5 text-destructive" />
            <span className="text-destructive font-medium">Eliminar Post</span>
          </button>
        </>
      ) : (
        <>
          {/* Hide Post */}
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button">
            <EyeOff className="w-5 h-5 text-muted-foreground" />
            <span className="text-foreground font-medium">Ocultar Post</span>
          </button>
          
          {/* Report Post */}
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button">
            <Flag className="w-5 h-5 text-muted-foreground" />
            <span className="text-foreground font-medium">Reportar Post</span>
          </button>
          
          {/* Block User */}
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-muted rounded-xl transition-colors premium-button">
            <UserX className="w-5 h-5 text-destructive" />
            <span className="text-destructive font-medium">Bloquear Usuario</span>
          </button>
        </>
      )}
    </div>
  </div>
</DialogContent>
```

### 🔐 PÁGINAS DE AUTENTICACIÓN EXACTAS

### LOGIN (`/pages/login.tsx`) - PANTALLA DE INICIO DE SESIÓN

**Layout EXACTO:**
```jsx
<div className="min-h-screen flex items-center justify-center premium-gradient p-4">
  <div className="w-full max-w-md">
    {/* Header */}
    <div className="text-center mb-8">
      <h1 className="text-3xl font-bold text-white mb-2">Log into</h1>
      <h2 className="text-3xl font-bold text-white">your account</h2>
    </div>

    {/* Form */}
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Email Input */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Username/Email"
                    className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-gray-300 focus:border-white/40 focus:ring-0 rounded-xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          {/* Password Input */}
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <Input
                      type="password"
                      placeholder="Password"
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-gray-300 focus:border-white/40 focus:ring-0 rounded-xl"
                      {...field}
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-3 text-gray-400 text-sm hover:text-white pl-[5px] pr-[5px]"
                    >
                      Forgot?
                    </button>
                  </div>
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full premium-button-primary h-12 text-lg font-semibold"
          >
            {loginMutation.isPending ? "Iniciando sesión..." : "Iniciar Sesión"}
          </Button>
        </form>
      </Form>

      {/* Links */}
      <div className="text-center space-y-4">
        <p className="text-white/80">
          ¿No tienes cuenta?{" "}
          <button
            onClick={() => setLocation("/register")}
            className="text-white font-semibold hover:underline"
          >
            Regístrate aquí
          </button>
        </p>
      </div>
    </div>
  </div>
</div>
```

### WELCOME (`/pages/welcome.tsx`) - LANDING PAGE

**Layout EXACTO:**
```jsx
<div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
  <div className="w-full max-w-md space-y-6">
    {/* Logo y título */}
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Balbu</h1>
      <p className="text-lg text-gray-600">Tu plataforma de citas para barberías</p>
    </div>

    {/* Features */}
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-sm">📅</span>
            </div>
            <span className="text-gray-700">Reserva citas fácilmente</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-sm">✂️</span>
            </div>
            <span className="text-gray-700">Encuentra los mejores barberos</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-sm">💬</span>
            </div>
            <span className="text-gray-700">Conecta con la comunidad</span>
          </div>
        </div>
      </CardContent>
    </Card>

    {/* Action Buttons */}
    <div className="space-y-3">
      <Button onClick={() => setLocation("/register")} className="w-full" size="lg">
        Crear Cuenta
      </Button>
      <Button onClick={() => setLocation("/login")} variant="outline" className="w-full" size="lg">
        Iniciar Sesión
      </Button>
    </div>

    <div className="text-center text-sm text-gray-500">
      ¿Eres barbero o dueño de barbería? 
      <br />
      Únete y haz crecer tu negocio
    </div>
  </div>
</div>
```

## 🎨 Sistema de Diseño

### **Colores y Variables CSS**
```css
/* Premium gradients */
--premium-gradient: linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(31, 41, 55) 50%, rgb(0, 0, 0) 100%);

/* Glassmorphism */
--glass-card: rgba(255, 255, 255, 0.1);
--glass-border: rgba(255, 255, 255, 0.2);

/* Dark theme */
--bg-primary: #0a0d12;
--bg-secondary: #151922;
--text-primary: #f8fafc;
--accent-blue: #3b82f6;
```

### **Componentes UI (Shadcn/ui)**
- Avatar, Badge, Button, Card, Dialog
- Input, Textarea, Select, Switch
- Tabs, Accordion, Sheet, Toast
- Calendar, Progress, Skeleton
- Todos con theming oscuro personalizado

### **Iconos (Lucide React)**
- Home, Search, Calendar, User, BarChart3
- MessageCircle, Heart, Share, MoreHorizontal
- Phone, MapPin, Clock, Star, Crown
- Todas las acciones tienen iconos consistentes

## 📱 Optimizaciones Móviles

### **Responsive Design**
- Diseño mobile-first
- Containers con máximo ancho
- Padding y margin optimizados
- Touch targets de 44px mínimo

### **Scroll Behaviors**
- Pull-to-refresh nativo
- Infinite scroll optimizado
- Auto-hide navigation en scroll
- Smooth scrolling

### **Performance**
- Lazy loading de páginas con React.lazy()
- Infinite queries para feeds
- Image loading states
- WebSocket para updates en tiempo real

## 🔄 Estados y Interacciones

### **Estados de Loading**
- Skeleton components
- Spinner de carga
- Progress bars
- Overlays de éxito/error

### **Notificaciones**
- Toast notifications (shadcn)
- Error states con retry
- Success confirmations
- Real-time updates

### **Gestores de Estado**
- TanStack Query para server state
- Zustand para client state
- Context API para theme/language
- Local storage para persistencia

## 🌍 Internacionalización

### **Contexto de Idioma** (`/contexts/LanguageContext.tsx`)
- Soporte español/inglés
- Función `t()` para traducciones
- Almacenamiento en localStorage
- Switch en perfil de usuario

### **Contexto de Tema** (`/contexts/ThemeContext.tsx`)
- Modo claro/oscuro
- Persistencia en localStorage
- Variables CSS dinámicas
- Toggle en configuraciones

## 🔐 Autenticación y Roles

### **Roles de Usuario**
- **Cliente:** Puede buscar, reservar, seguir barberos
- **Barbero:** Puede gestionar citas, crear posts, tener seguidores
- **Dueño:** Gestión completa del negocio + funciones de barbero

### **Protección de Rutas**
- Verificación de autenticación
- Control por roles específicos
- Redirección automática
- Verificación de setup de negocio

## 📊 Métricas y Analytics

### **Dashboard Metrics**
- Total de citas (hoy, mes, año)
- Ingresos generados
- Nuevos clientes
- Rating promedio
- Posts y engagement

### **Social Stats**
- Seguidores/Siguiendo
- Likes en posts
- Comentarios recibidos
- Shares de contenido

---

## 🛠️ INSTRUCCIONES EXACTAS PARA RESTAURACIÓN

### ✅ CHECKLIST COMPLETO DE VERIFICACIÓN

#### 1. **ESTRUCTURA BASE CRÍTICA**
```
client/src/
├── pages/ (39 archivos)
│   ├── home.tsx ⭐ (Feed principal con infinite scroll)
│   ├── search.tsx ⭐ (Búsqueda con geolocalización)
│   ├── appointments.tsx ⭐ (Calendar + timeline)
│   ├── dashboard.tsx ⭐ (Solo barberos/dueños)
│   ├── profile-new.tsx ⭐ (Header rojo + stats)
│   ├── chat.tsx ⭐ (Swipe-to-delete)
│   ├── create-post.tsx ⭐ (Solo barberos/dueños)
│   ├── notifications.tsx ⭐ (Badge + real-time)
│   ├── login.tsx ⭐ (Premium gradient background)
│   ├── welcome.tsx ⭐ (Landing page)
│   └── [rest of pages...]
├── components/ (25+ archivos)
│   ├── bottom-nav.tsx ⭐ (Flotante + auto-hide)
│   ├── post-card.tsx ⭐ (Instagram style)
│   ├── top-navigation.tsx ⭐ (Header azul)
│   ├── chat-icon.tsx ⭐ (Badge counter)
│   ├── mobile-container.tsx ⭐ (Main wrapper)
│   └── ui/ (45+ shadcn components)
├── hooks/
│   ├── useAuth.tsx ⭐
│   ├── useWebSocket.ts ⭐
│   ├── useChatUnreadCount.ts ⭐
│   └── [otros hooks...]
├── contexts/
│   ├── ThemeContext.tsx ⭐
│   └── LanguageContext.tsx ⭐
└── index.css ⭐ (Variables premium + glassmorphism)
```

#### 2. **CSS PREMIUM VARIABLES EXACTAS**
Verificar que `client/src/index.css` contenga:
```css
/* OBLIGATORIO: Variables premium */
--premium-gradient: linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(31, 41, 55) 50%, rgb(0, 0, 0) 100%);
--glass-card: rgba(255, 255, 255, 0.1);
--instagram-post-bg-dark: rgba(255, 255, 255, 0.05);

/* OBLIGATORIO: Clases premium */
.premium-nav-container { ... }
.premium-post-card { ... }
.premium-button { ... }
.premium-gradient { ... }
```

#### 3. **NAVEGACIÓN BOTTOM EXACTA**
`components/bottom-nav.tsx` DEBE tener:
- **Posición:** `fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999]`
- **Auto-hide:** `translate-y-full opacity-0` en scroll down
- **Badge chat:** Rojo con `animate-pulse` cuando unreadCount > 0
- **Responsive:** 3/4/5 items con diferentes `max-w-`
- **5 tabs exactos:** Home, Appointments, Dashboard, Chat, Profile

#### 4. **HOME FEED CRÍTICO**
`pages/home.tsx` DEBE tener:
- **Tabs:** "Feed" y "Cerca de ti" sticky top
- **Pull-to-refresh:** Círculo que crece, threshold 60px
- **Infinite scroll:** Trigger en 90% del scroll
- **FAB:** Flotante bottom-right solo para barberos/dueños
- **useInfiniteQuery:** TanStack Query v5 con paginación

#### 5. **POST CARDS ESTILO INSTAGRAM**
`components/post-card.tsx` DEBE tener:
- **Glassmorphism:** `rgba(255, 255, 255, 0.05)` background
- **Máximo 3 imágenes:** Grid layout específico
- **Actions:** Heart, MessageCircle, Share icons
- **Follow button:** Solo clientes → barberos/dueños
- **Options modal:** Editar/Eliminar (own) vs Hide/Report/Block (others)

#### 6. **APPOINTMENTS CALENDAR**
`pages/appointments.tsx` DEBE tener:
- **Timeline:** 6:00 AM - 11:00 PM, slots cada 30min
- **Mini calendar:** Grid 7 días con dots de estado
- **Cards citas:** Border-left color según estado
- **Estados:** pendiente=yellow, confirmada=green, cancelada=red
- **Botones:** Confirmar/Rechazar solo para barberos

#### 7. **SEARCH AVANZADA**
`pages/search.tsx` DEBE tener:
- **Debounced input:** 500ms delay
- **Filtros:** all/businesses/barbers buttons
- **Switch:** Servicio físico/domicilio
- **Geolocalización:** Auto-request, distance display
- **Cards resultados:** Aspect-video image, rating stars

#### 8. **CHAT SYSTEM**
`pages/chat.tsx` DEBE tener:
- **Tabs:** Conversaciones + Solicitudes (con badge)
- **SwipeableCard:** Left swipe reveal delete button
- **Real-time:** WebSocket updates
- **Badge counters:** Red circles con numbers

#### 9. **PROFILE SECTIONS**
`pages/profile-new.tsx` DEBE tener:
- **Header:** Degradado rojo `from-red-600 to-red-700`
- **Avatar:** 32x32 (w-32 h-32) centrado
- **Stats sociales:** Seguidores/Siguiendo clickeable
- **Badges rol:** Crown para dueño, Scissors para barbero
- **Configuraciones:** Tema switch, idioma button

#### 10. **AUTENTICACIÓN EXACTA**
- **Login:** Premium gradient, glassmorphism inputs
- **Welcome:** Gray background, feature cards
- **Protected routes:** Verificación rol + business setup

### 🎯 PRIORIDADES DE RESTAURACIÓN (ORDEN EXACTO)

**FASE 1 - NAVEGACIÓN CRÍTICA:**
1. `index.css` → Variables premium + glassmorphism
2. `bottom-nav.tsx` → Navegación flotante + auto-hide
3. `App.tsx` → Routing + lazy loading
4. `mobile-container.tsx` → Wrapper principal

**FASE 2 - FEED PRINCIPAL:**
5. `post-card.tsx` → Instagram style + glassmorphism
6. `home.tsx` → Infinite scroll + pull-to-refresh
7. `top-navigation.tsx` → Header azul + chat icon

**FASE 3 - FUNCIONALIDADES CORE:**
8. `search.tsx` → Debounced + geolocalización
9. `appointments.tsx` → Calendar + timeline + real-time
10. `profile-new.tsx` → Header rojo + stats + configuraciones

**FASE 4 - COMUNICACIÓN:**
11. `chat.tsx` → Swipe cards + real-time
12. `create-post.tsx` → Editor + progress + success overlays
13. `notifications.tsx` → Lista + badges + mark read

**FASE 5 - ADMINISTRACIÓN:**
14. `dashboard.tsx` → Métricas + restricción barberos/dueños
15. Business management pages
16. Settings y configuraciones avanzadas

### 🚨 VALIDACIÓN FINAL

**Cada componente restaurado DEBE pasar estos tests:**
- ✅ Glassmorphism effect visible
- ✅ Auto-hide navigation funciona
- ✅ Pull-to-refresh responsive
- ✅ Infinite scroll triggers correctly
- ✅ Real-time updates work
- ✅ Role-based access control
- ✅ Mobile responsive (max-w-md)
- ✅ Premium gradient backgrounds
- ✅ Badge counters animated
- ✅ WebSocket connection active

### 📝 NOTAS CRÍTICAS
- **NO usar mock data** - Solo datos reales de API
- **Mobile-first** - Todo debe funcionar en mobile
- **TanStack Query v5** - Object form solamente
- **Roles estrictos** - Cliente/Barbero/Dueño permissions
- **Premium theming** - Dark mode por defecto con glassmorphism
- **Real-time** - WebSocket para chat y appointments
- **Spanish by default** - Interfaz en español

El diseño debe ser **idéntico** al descrito en este reporte. Cada pixel, cada animación, cada interacción debe replicarse exactamente.