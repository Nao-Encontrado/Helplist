import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_PRODUTOS = '@mercadofacil:produtos';

export async function salvarProdutos(produtos) {
  await AsyncStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(produtos));
}

export async function carregarProdutos() {
  const dados = await AsyncStorage.getItem(CHAVE_PRODUTOS);
  return dados ? JSON.parse(dados) : [];
}