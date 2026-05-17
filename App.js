import React, { useState } from 'react'; 
import {
  StyleSheet, Text, View, SafeAreaView, ScrollView,
  TouchableOpacity, Modal, TextInput, KeyboardAvoidingView,
  Platform, Pressable, LogBox 
} from 'react-native';
import { StatusBar } from 'expo-status-bar'; 
import { MaterialIcons } from '@expo/vector-icons';
import Checkbox from 'expo-checkbox'; 
import EmojiPicker from 'react-native-emoji-chooser';
import Constants from 'expo-constants';
// Ignora o Aviso que é causado pelo EmojiPicker dentro do Modal
LogBox.ignoreLogs(['VirtualizedLists should never be nested']);  

export default function App() {
  const [tarefas, setTarefas] = useState([]); 
  const [modalVisivel, setModalVisivel] = useState(false); 
  const [novaTarefa, setNovaTarefa] = useState(''); 
  const [categoria, setCategoria] = useState(''); 
  const [emoji, setEmoji] = useState('📌'); 
  const [showEmojiPicker, setShowEmojiPicker] = useState(false); 


  // Formata a data atual p/ Exibir no header
  const dataAtual = new Intl.DateTimeFormat('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());

  // Adiciona Nova tarefa na list
  const adicionarTarefa = () => {
    if (!novaTarefa.trim()) return;
    const item = {
      id: Date.now(),
      nome: novaTarefa,
      categoria: categoria || 'Geral',
      emoji: emoji,
      feita: false
    };
    setTarefas([...tarefas, item]);
    setNovaTarefa(''); setCategoria(''); setEmoji('📌');
    setModalVisivel(false);
    setShowEmojiPicker(false);
  };

  // Alternar o Status da Tarefa (feita ou não)
  const alternarTarefa = (id) => {
    const novas = tarefas.map
        (t => t.id === id ? 
          { ...t, feita: !t.feita } : t);
    setTarefas(novas);
  };

  // JSX p/ (UI - Interface do Usuário)
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.titulo}>{dataAtual}</Text>
          <Text style={styles.subtitulo}>
            {tarefas.filter(t => !t.feita).length} incompletas, {tarefas.filter(t => t.feita).length} realizadas
          </Text>
        </View>

       {/* Seção de Tarefas Incompletas */}
        <Text style={styles.sectionTitle}>Incompletas</Text>
        {tarefas.filter(t => !t.feita).map(t => (
          <View key={t.id} style={styles.taskCard}>
            <Checkbox value={t.feita} onValueChange={() => alternarTarefa(t.id)} color="#515CC6" />
            <Text style={styles.emojiIcon}>{t.emoji}</Text>
            <View style={{flex: 1}}>
              <Text style={styles.taskName}>{t.nome}</Text>
              <Text style={styles.taskCategory}>{t.categoria}</Text>
            </View>
          </View>
        ))}

        {/* Seção de Tarefas Realizadas */}
        <Text style={styles.sectionTitle}>Realizadas</Text>
        {tarefas.filter(t => t.feita).map(t => (
          <View key={t.id} style={[styles.taskCard, { opacity: 0.5 }]}>
            <Checkbox value={t.feita} onValueChange={() => alternarTarefa(t.id)} color="#515CC6" />
            <Text style={[styles.taskName, styles.doneText]}>{t.nome}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Botão AdicionarTarefa */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisivel(true)}>
        <MaterialIcons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* Modal p/ AdicionarTarefa */}
      <Modal
        transparent
        visible={modalVisivel}
        animationType="slide"
        statusBarTranslucent={true}
      >

        {/* Fecha o Modal se ClicarFora */}
        <Pressable style={styles.modalOverlay}
        onPress={() => {setModalVisivel(false); setShowEmojiPicker(false);
        }}>

        {/* Evita que o Teclado Cubra o Conteúdo do Modal */}
          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardView}
          >

            {/* Conteúdo do Modal */}
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>

              <Text style={styles.modalHeader}>Nova Atividade</Text>

              <TextInput
                style={styles.input}
                placeholder="O que precisa ser feito?"
                onChangeText={setNovaTarefa}
                placeholderTextColor="#AAA"
                onFocus={() => setShowEmojiPicker(false)}
              />

              <View style={styles.row}>
                <TouchableOpacity 
                  style={styles.emojiBtn} 
                  onPress={() => setShowEmojiPicker(!showEmojiPicker)}
                >
                  <Text style={{fontSize: 20}}>{emoji}</Text>
                </TouchableOpacity>

                <TextInput
                  style={[styles.input, {flex: 1, marginBottom: 0}]}
                  placeholder="Categoria"
                  onChangeText={setCategoria}
                  placeholderTextColor="#AAA"
                  onFocus={() => setShowEmojiPicker(false)}
                />
              </View>

              {/* EmojiPicker */}
              {showEmojiPicker && (
                <View style={styles.emojiPickerContainer}>
                  <EmojiPicker
                    onSelect={(char) => {
                      setEmoji(char);
                      setShowEmojiPicker(false);
                    }}
                  />
                </View>
              )}

               {/* Botão Salvar NovaTarefa */}
              <TouchableOpacity style={styles.btnSalvar} onPress={adicionarTarefa}>
                <Text style={styles.btnText}>Adicionar Tarefa</Text>
              </TouchableOpacity>

            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}


  // Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingTop: Platform.OS === 'android' ? Constants.statusBarHeight : 0
  },
  scroll: {
    padding: 20
  },
  header: {
    marginBottom: 25
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    textTransform: 'capitalize'
  },
  subtitulo: {
    color: '#888',
    fontSize: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 15,
    color: '#333'
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    marginBottom: 10
  },
  emojiIcon: {
    fontSize: 20,
    marginHorizontal: 10
  },
  taskName: {
    fontSize: 16,
    fontWeight: '500'
  },
  taskCategory: {
    fontSize: 12,
    color: '#AAA'
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: '#AAA',
    marginLeft: 10,
    flex: 1
  },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    backgroundColor: '#515CC6',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end'
  },
  keyboardView: {
    width: '100%',
    maxHeight: '90%'
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 25,
    paddingBottom: Platform.OS === 'ios' ? 40 : 25
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: '#EEE',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    color: '#000'
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15
  },
  emojiBtn: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emojiPickerContainer: {
    height: 250,
    marginBottom: 15,
    overflow: 'hidden' 
  },
  btnSalvar: {
    backgroundColor: '#515CC6',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    flexShrink: 0
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});