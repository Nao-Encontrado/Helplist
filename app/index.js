import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, SafeAreaView, Alert, ActivityIndicator
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function TelaPrincipal() {
  const { 
    usuario, realizarLogin, logout, carregando,
    produtos, lista, adicionarNaLista, removerDaLista, limparLista 
  } = useApp();

  // Estados do Login
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  // Estados da Lista de Compras
  const [pesquisa, setPesquisa] = useState('');

  // ==========================================
  // FLUXO 1: SE NÃO ESTIVER LOGADO (TELA DE LOGIN)
  // ==========================================
  if (!usuario) {
    function Login() {
      if (!email.trim() || !senha.trim()) {
        Alert.alert('Erro', 'Preencha todos os campos.');
        return;
      }
      const resultado = realizarLogin(email.trim(), senha);
      if (!resultado) {
        Alert.alert('Erro', 'E-mail ou senha incorretos.');
      }
    }

    return (
      <SafeAreaView style={styles.containerCentro}>
        <View style={styles.cartaoLogin}>
          <Text style={styles.tituloLogin}>HelpList 🛒</Text>
          <Text style={styles.subtituloLogin}>Faça login para acessar suas listas</Text>

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Senha"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />

          <TouchableOpacity style={styles.botaoLogin} onPress={Login} disabled={carregando}>
            {carregando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.botaoTextoLogin}>ENTRAR</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ==========================================
  // FLUXO 2: SE ESTIVER LOGADO (TELA DA LISTA DE COMPRAS)
  // ==========================================
  const totalEstimado = lista.reduce((soma, item) => soma + (item.preco * item.qtd), 0);
  
  const produtosFiltrados = produtos.filter(p => 
    p.nome.toLowerCase().includes(pesquisa.toLowerCase())
  );

  function AdicionarItem(produto) {
    const jaExiste = lista.find(l => l.prodId === produto.id);
    if (jaExiste) {
      Alert.alert('Info', 'Este produto já está na sua lista.');
      return;
    }

    adicionarNaLista({
      id: Date.now().toString(),
      prodId: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      unidade: produto.unidade,
      qtd: 1
    });
  }

  return (
    <SafeAreaView style={styles.containerLista}>
      {/* Cabeçalho com informações de perfil */}
      <View style={styles.headerLista}>
        <View>
          <Text style={styles.txtBoasVindas}>Olá, {usuario.email}</Text>
          <Text style={styles.txtPerfil}>Perfil: {usuario.perfil}</Text>
        </View>
        <TouchableOpacity style={styles.btnSair} onPress={logout}>
          <Text style={styles.txtSair}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Caixa de Pesquisa para adicionar itens */}
      <TextInput
        style={styles.buscaInput}
        placeholder="Buscar produto para adicionar..."
        value={pesquisa}
        onChangeText={setPesquisa}
        placeholderTextColor="#999"
      />

      {/* Janela flutuante de sugestões baseada na busca */}
      {pesquisa.length > 0 && (
        <View style={styles.sugestoesContainer}>
          <FlatList
            data={produtosFiltrados}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.itemSugestao} onPress={() => {
                AdicionarItem(item);
                setPesquisa('');
              }}>
                <Text style={styles.txtSugestao}>{item.nome} — R$ {item.preco.toFixed(2)} / {item.unidade}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={<Text style={styles.vazioTxt}>Nenhum produto cadastrado no banco.</Text>}
          />
        </View>
      )}

      {/* Listagem do Carrinho / Compras do usuário */}
      <View style={styles.carrinhoCard}>
        <View style={styles.carrinhoHeader}>
          <Text style={styles.tituloCarrinho}>Itens na Lista ({lista.length})</Text>
          {lista.length > 0 && (
            <TouchableOpacity onPress={limparLista}>
              <Text style={styles.limparTxt}>Limpar Tudo</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={lista}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.itemCarrinho}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nomeProd}>{item.nome}</Text>
                <Text style={styles.detalheProd}>1x R$ {item.preco.toFixed(2)}</Text>
              </View>
              <Text style={styles.subtotalItem}>R$ {item.preco.toFixed(2)}</Text>
              <TouchableOpacity onPress={() => removerDaLista(item.id)}>
                <Text style={styles.removerBtn}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.vazioTxt}>Sua lista está vazia. Digite algo acima para começar!</Text>
          }
        />

        {/* Rodapé fixo com o valor total acumulado */}
        <View style={styles.totalBox}>
          <Text style={styles.totalTxtLabel}>Total Estimado:</Text>
          <Text style={styles.totalTxtValor}>R$ {totalEstimado.toFixed(2)}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Estilos da Tela de Login
  containerCentro: { flex: 1, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', padding: 20 },
  cartaoLogin: { backgroundColor: '#fff', width: '100%', maxWidth: 340, padding: 24, borderRadius: 16, boxShadow: '0px 2px 8px rgba(0,0,0,0.1)', elevation: 4 },
  tituloLogin: { fontSize: 28, fontWeight: 'bold', color: '#007bff', textAlign: 'center', marginBottom: 4 },
  subtituloLogin: { fontSize: 13, color: '#777', textAlign: 'center', marginBottom: 24 },
  input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#e0e0e0', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 15, color: '#333' },
  botaoLogin: { backgroundColor: '#007bff', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  botaoTextoLogin: { color: '#fff', fontWeight: 'bold', fontSize: 15 },

  // Estilos da Tela de Lista de Compras
  containerLista: { flex: 1, backgroundColor: '#f0f0f0', padding: 16 },
  headerLista: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 12 },
  txtBoasVindas: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  txtPerfil: { fontSize: 11, color: '#777', textTransform: 'uppercase', marginTop: 2 },
  btnSair: { backgroundColor: '#dc3545', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6 },
  txtSair: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  buscaInput: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 15, color: '#333' },
  sugestoesContainer: { backgroundColor: '#fff', borderRadius: 8, maxHeight: 160, borderWidth: 1, borderColor: '#eee', marginTop: 4, position: 'absolute', top: 125, left: 16, right: 16, zIndex: 10, elevation: 5 },
  itemSugestao: { padding: 12, borderBottomWidth: 0.5, borderColor: '#eee' },
  txtSugestao: { fontSize: 14, color: '#333' },
  carrinhoCard: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14, marginTop: 12 },
  carrinhoHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  tituloCarrinho: { fontSize: 14, fontWeight: 'bold', color: '#555' },
  limparTxt: { color: '#dc3545', fontWeight: '600', fontSize: 13 },
  itemCarrinho: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderColor: '#eee' },
  nomeProd: { fontSize: 15, fontWeight: '500', color: '#333' },
  detalheProd: { fontSize: 12, color: '#777', marginTop: 2 },
  subtotalItem: { fontSize: 14, fontWeight: 'bold', color: '#333', marginRight: 12 },
  removerBtn: { color: '#e74c3c', fontSize: 16, padding: 4 },
  vazioTxt: { color: '#999', textAlign: 'center', padding: 20, fontSize: 13 },
  totalBox: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTopWidth: 2, borderColor: '#eee' },
  totalTxtLabel: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  totalTxtValor: { fontSize: 18, fontWeight: 'bold', color: '#28a745' }
});