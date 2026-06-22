import { Tabs } from 'expo-router';
import { AppProvider, useApp } from '../context/AppContext';

// Criamos um componente interno para conseguir usar o "useApp()" com segurança
function MenuAbas() {
  const { usuario } = useApp();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#007bff' },
        headerTintColor: '#fff',
        tabBarActiveTintColor: '#007bff',
      }}
    >
      {/* 1. Aba Index (Controla dinamicamente se exibe Login ou muda de título) */}
      <Tabs.Screen
        name="index"
        options={{ 
          title: usuario ? 'Painel Inicial' : 'Login',
          // Se o usuário já estiver logado, podemos ocultar essa aba para não dar confusão
          href: usuario ? null : '/', 
        }}
      />

      {/* 2. Aba Comparar (Aparece para qualquer usuário logado) */}
      <Tabs.Screen
        name="comparar"
        options={{ 
          title: 'Comparar Lista',
          // Executa um bloqueio visual na aba: se não tiver usuário logado, ela some do menu inferior
          href: usuario ? '/comparar' : null, 
        }}
      />

      {/* 3. Aba Admin (SÓ aparece se o perfil do usuário for estritamente 'admin') */}
      <Tabs.Screen
        name="admin"
        options={{ 
          title: 'Admin',
          // Executa a trava do menu inferior para usuários normais ou deslogados
          href: usuario?.perfil === 'admin' ? '/admin' : null,
        }}
      />
    </Tabs>
  );
}

// O AppProvider precisa envelopar tudo para que o MenuAbas possa ler o contexto
export default function Layout() {
  return (
    <AppProvider>
      <MenuAbas />
    </AppProvider>
  );
}