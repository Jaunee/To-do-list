const { createApp, reactive, computed, watch, toRefs } = Vue;

createApp({
  components: { TodoItem: window.TodoItem },
  setup(){
    const MAX_LEN = 120;
    const state = reactive({
      avatar: window.loadAvatar(),
      newTask: '',
      newPriority: 'media',
      filter: 'all',
      query: '',
      sortBy: 'new',
      todos: window.loadTodos(),
      lastDeleted: null
    });

    const tooShort = computed(()=> state.newTask.trim().length > 0 && state.newTask.trim().length < 2);
    const tooLong  = computed(()=> state.newTask.trim().length > MAX_LEN);
    const canAdd   = computed(()=> {
      const l = state.newTask.trim().length;
      return l >= 2 && l <= MAX_LEN;
    });

    const filteredTodos = computed(()=>{
      let arr = state.todos.slice();
      if(state.filter==='active') arr = arr.filter(t=>!t.completed);
      if(state.filter==='completed') arr = arr.filter(t=>t.completed);
      const q = state.query.toLowerCase();
      if(q) arr = arr.filter(t => (t.text || '').toLowerCase().includes(q));
      switch(state.sortBy){
        case 'old': arr.sort((a,b)=> a.createdAt - b.createdAt); break;
        case 'active': arr.sort((a,b)=> (a.completed===b.completed?0:(a.completed?1:-1))); break;
        case 'done': arr.sort((a,b)=> (a.completed===b.completed?0:(a.completed?-1:1))); break;
        case 'priority': {
          const p = { alta:3, media:2, baja:1 };
          arr.sort((a,b)=> (p[(b.priority||'media')] - p[(a.priority||'media')]) || (b.createdAt-a.createdAt));
          break;
        }
        default: arr.sort((a,b)=> b.createdAt - a.createdAt);
      }
      return arr;
    });

    const remaining   = computed(()=> state.todos.filter(t=>!t.completed).length);
    const completed   = computed(()=> state.todos.filter(t=> t.completed).length);
    const allCompleted = computed(()=> state.todos.length>0 && state.todos.every(t=>t.completed));

    watch(()=>state.todos, (val)=>window.saveTodos(val), { deep:true });

    function addTodo(){
      if(!canAdd.value) return;
      state.todos.unshift({
        id: (crypto.randomUUID && crypto.randomUUID()) || (String(Date.now())+Math.random().toString(16).slice(2)),
        text: state.newTask.trim(),
        priority: state.newPriority || 'media',
        completed:false,
        createdAt: Date.now()
      });
      state.newTask = '';
      state.newPriority = 'media';
    }

    function toggleTodo(id){
      const i = state.todos.findIndex(t=>t.id===id);
      if(i>-1) state.todos[i].completed = !state.todos[i].completed;
    }

    function removeTodo(id){
      const i = state.todos.findIndex(t=>t.id===id);
      if(i>-1){
        state.lastDeleted = state.todos[i];
        state.todos.splice(i,1);
      }
    }

    function undoDelete(){
      if(state.lastDeleted){
        state.todos.unshift(state.lastDeleted);
        state.lastDeleted = null;
      }
    }

    function clearCompleted(){ state.todos = state.todos.filter(t=>!t.completed); }

    function clearAll(){
      if(confirm('¿Eliminar TODAS las tareas?')) {
        state.todos = [];
        state.lastDeleted = null;
      }
    }

    function setFilter(f){ state.filter = f; }

    function toggleAll(){
      const make = !allCompleted.value;
      state.todos = state.todos.map(t => ({ ...t, completed: make }));
    }

    function editTodo(payload){
      const { id, text, priority } = payload;
      const i = state.todos.findIndex(t=>t.id===id);
      if(i>-1){
        state.todos[i].text = text;
        state.todos[i].priority = priority || 'media';
      }
    }

    // === Avatar ===
    function onAvatarChange(evt){
      const file = evt.target.files && evt.target.files[0];
      if(!file) return;
      if(!file.type.startsWith('image/')) { evt.target.value = ''; return; }
      const reader = new FileReader();
      reader.onload = (e)=>{
        const dataUrl = String(e.target.result || '');
        state.avatar = dataUrl;
        window.saveAvatar(dataUrl);
        evt.target.value = '';
      };
      reader.readAsDataURL(file);
    }
    function clearAvatar(){
      state.avatar = '';
      window.clearAvatarStorage();
      const input = document.getElementById('avatarInput');
      if(input) input.value = '';
    }
    function triggerAvatarInput(){
      const input = document.getElementById('avatarInput');
      if(input) input.click();
    }

    return {
      ...toRefs(state),
      MAX_LEN, filteredTodos, remaining, completed, allCompleted, tooShort, tooLong, canAdd,
      addTodo, toggleTodo, removeTodo, clearCompleted, clearAll, setFilter, toggleAll,
      editTodo, undoDelete,
      onAvatarChange, clearAvatar, triggerAvatarInput
    };
  }
}).mount('#app');
