import React, { createContext, useContext, useState, useEffect } from 'react';
import { salvarProdutos, carregarProdutos } from '../storage/storage';
import { produtosDefault } from '../storage/produtosDefault';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [produtos, setProdutos] = useState([]);
  const [lista, setLista] = useState([]);
  const [usuario, setUsuario] = useState(null); 
  const [carregando, setCarregando] = useState(false);

  // Carrega produtos salvos quando o app abre (Seu código original)
  useEffect(() => {
    async function carregar() {
      const produtosSalvos = await carregarProdutos();
      if (produtosSalvos.length === 0) {
        setProdutos(produtosDefault);
      } else {
        setProdutos(produtosSalvos);
      }
    }
    carregar();
  }, []);

  // Salva no celular sempre que a lista de produtos mudar (Seu código original)
  useEffect(() => {
    if (produtos.length > 0) {
      salvarProdutos(produtos);
    }
  }, [produtos]);

  // Função de validação de Login
  const realizarLogin = (email, senha) => {
    setCarregando(true); 
    
    if (email === 'admin@email.com' && senha === '1234') {
      setUsuario({ email, perfil: 'admin' });
      setCarregando(false);
      return 'admin';
    } else if (email === 'user@email.com' && senha === '1234') {
      setUsuario({ email, perfil: 'comum' });
      setCarregando(false);
      return 'comum';
    }
    
    setCarregando(false);
    return false;
  };

  // Função de Logout (sair do app)
  const logout = () => {
    setUsuario(null);
  };

  // Suas funções originais mantidas exatamente iguais:
  function adicionarProduto(produto) {
    setProdutos(anterior => [...anterior, produto]);
  }

  function removerProduto(id) {
    setProdutos(anterior => anterior.filter(p => p.id !== id));
    setLista(anterior => anterior.filter(i => i.prodId !== id));
  }

  function adicionarNaLista(item) {
    setLista(anterior => [...anterior, item]);
  }

  function removerDaLista(id) {
    setLista(anterior => anterior.filter(i => i.id !== id));
  }

  function limparLista() {
    setLista([]);
  }

  return (
    <AppContext.Provider value={{
      produtos,
      lista,
      usuario,          
      realizarLogin,    
      logout,           
      carregando,
      adicionarProduto,
      removerProduto,
      adicionarNaLista,
      removerDaLista,
      limparLista,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}