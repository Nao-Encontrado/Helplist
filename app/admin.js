import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, SafeAreaView, ScrollView, Alert
} from 'react-native';
import { useApp } from '../context/AppContext';
import { useRouter } from 'expo-router';

const UNIDADES = ['UN', 'PC', 'KG', 'GR', 'LT', 'ML'];

export default function TelaAdmin() {
  const { produtos, adicionarProduto, removerProduto, usuario, logout, carregando } = useApp();
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [unidade, setUnidade] = useState('UN');
  const router = useRouter();

  // Segurança: Redireciona para o login caso não seja o administrador
  useEffect(() => {
    if (!carregando && (!usuario || usuario.perfil !== 'admin')) {
      router.replace('/'); 
    }
  }, [usuario, carregando]);

  // Enquanto valida o login global, impede a renderização incompleta
  if (carregando) {
    return (
      <View style={styles.containerCentro}>
        <Text style={styles.txtMensagem}>Verificando credenciais...</Text>
      </View>
    );
  }

  // Se o usuário não for válido, bloqueia a tela imediatamente
  if (!usuario || usuario.perfil !== 'admin') {
    return (
      <View style={styles.containerCentro}>
        <Text style={styles.txtMensagem}>Acesso negado.</Text>
      </View>
    );
  }

  function Adicionar() {
    const precoNum = parseFloat(preco.replace(',', '.'));
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome do produto.');
      return;
    }
    if (isNaN(precoNum) || precoNum < 0) {
      Alert.alert('Atenção', 'Informe um preço válido.');
      return;
    }
    adicionarProduto({
      id: Date.now().toString(),
      nome: nome.trim(),
      preco: precoNum,
      unidade,
    });
    setNome('');
    setPreco('');
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Barra Superior Executando o Logout */}
      <View style={styles.headerAdmin}>
        <Text style={styles.txtBoasVindas}>Painel Administrador</Text>
        <TouchableOpacity style={styles.botaoSair} onPress={logout}>
          <Text style={styles.txtSair}>Sair</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>
        {/* Formulário de cadastro */}
        <View style={styles.caixa}>
          <Text style={styles.secao}>Adicionar produto</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome do produto"
            value={nome}
            onChangeText={setNome}
          />
          <TextInput
            style={styles.input}
            placeholder="Preço (ex: 5,99)"
            keyboardType="decimal-pad"
            value={preco}
            onChangeText={setPreco}
          />
          <Text style={styles.label}>Unidade padrão</Text>
          <View style={styles.unidades}>
            {UNIDADES.map(u => (
              <TouchableOpacity
                key={u}
                style={[styles.pilula, unidade === u && styles.pilulaSel]}
                onPress={() => setUnidade(u)}
              >
                <Text style={[styles.pilulaTxt, unidade === u && styles.pilulaTxtSel]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.botaoAdd} onPress={Adicionar}>
            <Text style={styles.botaoTxt}>+ ADICIONAR PRODUTO</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de produtos cadastrados */}
        <View style={styles.caixa}>
          <Text style={styles.secao}>Produtos cadastrados ({produtos.length})</Text>
          <FlatList
            data={produtos}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.itemProduto}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemNome}>{item.nome}</Text>
                  <Text style={styles.itemPreco}>R$ {item.preco.toFixed(2)} / {item.unidade}</Text>
                </View>
                <TouchableOpacity onPress={() => removerProduto(item.id)}>
                  <Text style={styles.remover}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
            ListEmptyComponent={<Text style={styles.vazio}>Nenhum produto ainda.</Text>}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0' },
  containerCentro: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0' },
  txtMensagem: { fontSize: 16, color: '#333', fontWeight: '500' },
  headerAdmin: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee' },
  txtBoasVindas: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  botaoSair: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6, backgroundColor: '#dc3545' },
  txtSair: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  conteudo: { padding: 16, gap: 12 },
  caixa: { backgroundColor: '#fff', borderRadius: 12, padding: 14 },
  secao: { fontSize: 11, fontWeight: '600', color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  input: { borderBottomWidth: 1, borderColor: '#ddd', padding: 8, marginBottom: 12, fontSize: 14, color: '#222' },
  label: { fontSize: 12, color: '#888', marginBottom: 6 },
  unidades: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 4 },
  pilula: { borderWidth: 0.5, borderColor: '#ccc', borderRadius: 20, paddingVertical: 4, paddingHorizontal: 10 },
  pilulaSel: { backgroundColor: '#007bff', borderColor: '#007bff' },
  pilulaTxt: { fontSize: 12, color: '#666' },
  pilulaTxtSel: { color: '#fff' },
  botaoAdd: { backgroundColor: '#007bff', padding: 12, borderRadius: 8, marginTop: 12, alignItems: 'center' },
  botaoTxt: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  vazio: { color: '#bbb', textAlign: 'center', paddingVertical: 14, fontSize: 13 },
  itemProduto: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderColor: '#eee' },
  itemNome: { fontSize: 14, color: '#222' },
  itemPreco: { fontSize: 12, color: '#888', marginTop: 2 },
  remover: { color: '#e74c3c', fontSize: 18, padding: 4 }
});