// Componente global con edición inline y chip de prioridad
window.TodoItem = {
  name: 'TodoItem',
  props: { todo: { type: Object, required: true } },
  emits: ['toggle','remove','edit'],
  data(){
    return {
      editing: false,
      draftText: this.todo.text,
      draftPriority: this.todo.priority || 'media'
    };
  },
  computed:{ isDone(){ return !!this.todo.completed; } },
  methods:{
    onToggle(){ this.$emit('toggle', this.todo.id); },
    onRemove(){ this.$emit('remove', this.todo.id); },
    startEdit(){
      this.editing = true;
      this.draftText = this.todo.text;
      this.draftPriority = this.todo.priority || 'media';
      this.$nextTick(()=>{ const el = this.$refs.editInput; if(el) el.focus(); });
    },
    cancelEdit(){ this.editing = false; },
    saveEdit(){
      const text = (this.draftText || '').trim();
      if(text.length < 2) return;
      this.$emit('edit', { id:this.todo.id, text, priority:this.draftPriority });
      this.editing = false;
    }
  },
  template: `
    <div class="todo" :class="{ completed: isDone }" role="listitem">
      <button class="check" :data-checked="isDone" @click="onToggle" :aria-pressed="isDone" :aria-label="isDone ? 'Marcar como activa' : 'Marcar como completada'">
        <svg v-if="isDone" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
      </button>

      <div class="text" v-if="!editing">
        {{ todo.text }}
        <span class="prio" :class="todo.priority || 'media'">{{ (todo.priority || 'media').toUpperCase() }}</span>
      </div>

      <div v-else style="display:flex; gap:8px; align-items:center; width:100%;">
        <input ref="editInput" class="field" style="flex:1; padding:10px 12px;" v-model.trim="draftText" @keydown.enter.prevent="saveEdit" @keydown.esc.prevent="cancelEdit">
        <select class="select" v-model="draftPriority">
          <option value="baja">Baja</option>
          <option value="media">Media</option>
          <option value="alta">Alta</option>
        </select>
        <button class="addBtn" @click="saveEdit" aria-label="Guardar">Guardar</button>
        <button class="iconBtn" @click="cancelEdit" aria-label="Cancelar">✕</button>
      </div>

      <div class="actions" v-if="!editing">
        <button class="iconBtn" @click="startEdit" aria-label="Editar tarea">✎</button>
        <button class="iconBtn danger" @click="onRemove" aria-label="Eliminar tarea">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ef4444" d="M6 7h12v2H6zm2 3h8l-1 9H9zM10 4h4l1 2H9z"/></svg>
        </button>
      </div>
    </div>
  `
};
