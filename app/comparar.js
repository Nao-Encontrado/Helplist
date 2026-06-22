import React, { useMemo } from 'react';
import {
  View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, Alert
} from 'react-native';
import { useApp } from '../context/AppContext';
import { produtosDefault } from '../storage/produtosDefault';

export default function TelaComparar() {
  // 1. Puxamos a "lista", as funções de modificação e o logout do contexto global
  const { produtos, lista, adicionarNaLista, removerDaLista, limparLista, logout } = useApp();

  // Ordena os produtos cadastrados do mais barato ao mais caro
  const ordenados = useMemo(() => {
    return [...produtos].sort((a, b) => a.preco - b.preco);
  }, [produtos]);

  // 2. Calcula dinamicamente o valor total acumulado dos itens que estão no carrinho
  const totalGeral = lista.reduce((soma, i) => soma + (i.preco * i.qtd), 0);

  function InteragirLista(produto) {
    const itemExistente = lista.find(l => l.prodId === produto.id);

    if (itemExistente) {
      // Se já existe, remove da lista de compras
      removerDaLista(itemExistente.id);
    } else {
      // Se não existe, adiciona com quantidade inicial igual a 1
      adicionarNaLista({
        id: Date.now().toString(),
        prodId: produto.id,
        nome: produto.nome,
        preco: produto.preco,
        unidade: produto.unidade,
        qtd: 1
      });
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Cabeçalho Superior com Somatório Geral */}
      <View style={styles.topoCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.totalLabel}>Total da sua Lista:</Text>
          <Text style={styles.totalValor}>R$ {totalGeral.toFixed(2)}</Text>
        </View>
        {lista.length > 0 && (
          <TouchableOpacity style={styles.btnLimpar} onPress={limparLista}>
            <Text style={styles.btnLimparTxt}>Limpar Lista ({lista.length})</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={ordenados}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.conteudo}
        ListHeaderComponent={
          <Text style={styles.cabecalho}>
            Toque em um produto para adicionar ou remover da sua lista de compras.
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhum produto cadastrado no Admin ainda.</Text>
        }
        renderItem={({ item, index }) => {
          // Procura o mesmo produto na lista do Sistema pelo Nome
          const produtoSistema = produtosDefault.find(
            p => p.nome.toLowerCase() === item.nome.toLowerCase()
          );

          const temNoSistema = !!produtoSistema;
          const precoSistema = temNoSistema ? produtoSistema.preco : 0;
          
          const eMaisBaratoQueSistema = temNoSistema && item.preco < precoSistema;
          const eMaisCaroQueSistema = temNoSistema && item.preco > precoSistema;
          const ePrecoIgual = temNoSistema && item.preco === precoSistema;

          // Verifica se este item específico já foi clicado/adicionado na lista
          const naLista = lista.some(l => l.prodId === item.id);

          return (
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={() => InteragirLista(item)}
              style={[
                styles.item, 
                eMaisBaratoQueSistema && styles.itemMaisBarato,
                eMaisCaroQueSistema && styles.itemMaisCaro,
                ePrecoIgual && styles.itemPrecoIgual,
                naLista && styles.itemSelecionadoNoCarrinho
              ]}
            >
              {/* Indicador de Posição / Status de Seleção */}
              <View style={styles.posicao}>
                {naLista ? (
                  <Text style={styles.checkIcon}>🛒</Text>
                ) : (
                  <Text style={[
                    styles.posicaoTxt, 
                    eMaisBaratoQueSistema && styles.posicaoMaisBarato
                  ]}>
                    {index + 1}º
                  </Text>
                )}
              </View>
              
              <View style={{ flex: 1 }}>
                <Text style={styles.itemNome}>{item.nome} {naLista && <Text style={styles.txtAdicionado}>(Na Lista)</Text>}</Text>
                <Text style={styles.itemUnidade}>por {item.unidade}</Text>
                
                {temNoSistema ? (
                  <Text style={styles.txtPrecoSistema}>
                    No Sistema: R$ {precoSistema.toFixed(2)}
                  </Text>
                ) : (
                  <Text style={styles.txtExclusivo}>Não cadastrado no sistema</Text>
                )}
              </View>

              <View style={styles.precoWrap}>
                <Text style={[
                  styles.itemPreco, 
                  eMaisBaratoQueSistema && styles.precoMaisBarato,
                  eMaisCaroQueSistema && styles.precoMaisCaro
                ]}>
                  R$ {item.preco.toFixed(2)}
                </Text>

                {/* Badges dinâmicos */}
                {eMaisBaratoQueSistema && (
                  <Text style={[styles.badge, styles.badgeSucesso]}>Mais barato</Text>
                )}
                {eMaisCaroQueSistema && (
                  <Text style={[styles.badge, styles.badgePerigo]}>Mais caro</Text>
                )}
                {ePrecoIgual && (
                  <Text style={[styles.badge, styles.badgeAlerta]}>Preço igual</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0' },
  conteudo: { padding: 16, paddingBottom: 30, gap: 8 },
  cabecalho: { fontSize: 12, color: '#777', marginBottom: 8, textAlign: 'center', lineHeight: 16 },
  vazio: { color: '#bbb', textAlign: 'center', paddingVertical: 40, fontSize: 13 },
  
  // Caixa Superior do Painel de Valores Totais
  topoCard: { backgroundColor: '#fff', padding: 16, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#e2e8f0', elevation: 2 },
  totalLabel: { fontSize: 12, color: '#666', fontWeight: '500' },
  totalValor: { fontSize: 24, fontWeight: 'bold', color: '#28a745', marginTop: 2 },
  btnLimpar: { backgroundColor: '#fff0f0', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#fbcfe8' },
  btnLimparTxt: { color: '#e11d48', fontSize: 12, fontWeight: '600' },

  // Estilo Base do Item
  item: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: '#ddd' },
  itemSelecionadoNoCarrinho: { borderColor: '#007bff', backgroundColor: '#eff6ff', borderLeftColor: '#007bff' },
  
  // Estilos Modificados pela Comparação
  itemMaisBarato: { borderLeftColor: '#28a745', backgroundColor: '#f6fffa' },
  itemMaisCaro: { borderLeftColor: '#dc3545', backgroundColor: '#fff5f5' },
  itemPrecoIgual: { borderLeftColor: '#ffc107', backgroundColor: '#fffdf5' },
  
  posicao: { width: 32, alignItems: 'center' },
  posicaoTxt: { fontSize: 14, fontWeight: '700', color: '#bbb' },
  posicaoMaisBarato: { color: '#28a745' },
  checkIcon: { fontSize: 14 },
  
  itemNome: { fontSize: 14, color: '#222', fontWeight: '500' },
  txtAdicionado: { fontSize: 12, color: '#007bff', fontWeight: 'bold' },
  itemUnidade: { fontSize: 12, color: '#999', marginTop: 2 },
  
  txtPrecoSistema: { fontSize: 11, color: '#666', marginTop: 4, fontWeight: '500' },
  txtExclusivo: { fontSize: 11, color: '#999', marginTop: 4, fontStyle: 'italic' },
  
  precoWrap: { alignItems: 'flex-end' },
  itemPreco: { fontSize: 16, fontWeight: '700', color: '#333' },
  precoMaisBarato: { color: '#28a745' },
  precoMaisCaro: { color: '#dc3545' },
  
  badge: { fontSize: 10, color: '#fff', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2, marginTop: 3, fontWeight: 'bold' },
  badgeSucesso: { backgroundColor: '#28a745' },
  badgePerigo: { backgroundColor: '#dc3545' },
  badgeAlerta: { backgroundColor: '#ffc107', color: '#333' },
});