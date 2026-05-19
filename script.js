const API = 'https://backend-festa-junina-two.vercel.app/eventos';

document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('eventos');
  if (!container) {
    console.error('❌ Erro: <div id="eventos"> não encontrado no HTML');
    return;
  }
  
  container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:20px;">Carregando eventos... 🔥</p>';

  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error(`Falha no servidor: ${res.status}`);
    
    const eventos = await res.json();
    container.innerHTML = '';

    if (!Array.isArray(eventos) || eventos.length === 0) {
      container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:20px;">Nenhum evento cadastrado no Arraiá ainda! 🔥</p>';
      return;
    }

    eventos.forEach((evento, index) => {
      const img = evento.imagem || 'https://blog.pingouin.com.br/wp-content/uploads/2023/05/sao-joao-batista.jpg';
      container.innerHTML += `
        <div class="card">
          <img src="${img}" alt="${evento.titulo || 'Evento'}">
          <div class="card-content">
            <h3>${evento.titulo || 'Sem título'}</h3>
            <p>${evento.descricao || 'Sem descrição.'}</p>
            <strong>📅 ${evento.horario || 'A definir'}</strong>
            <button class="btn-vou-ir" onclick="adicionarInteresse(${index})">
              ❤️ <span class="contador-${index}">0</span>
            </button>
          </div>
        </div>
      `;
    });
    carregarInteresses(eventos);
  } catch (erro) {
    console.error('❌ Erro ao carregar:', erro);
    container.innerHTML = `<p style="text-align:center; grid-column:1/-1; color:#b22222; padding:20px;">Erro: ${erro.message}</p>`;
  }

  // Ativa animações de scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.card, .comida-card, .ingresso-card, .galeria-grid img').forEach(el => observer.observe(el));
});

/* INTERESSES (LocalStorage) */
function carregarInteresses(eventos) {
  eventos.forEach((_, i) => {
    const cont = localStorage.getItem(`evento-${i}`) || 0;
    const el = document.querySelector(`.contador-${i}`);
    if (el) el.textContent = cont;
  });
}

function adicionarInteresse(index) {
  let c = parseInt(localStorage.getItem(`evento-${index}`) || 0);
  localStorage.setItem(`evento-${index}`, ++c);
  const el = document.querySelector(`.contador-${index}`);
  if (el) el.textContent = c;
}

/* NAVEGAÇÃO */
function scrollProgramacao() { document.getElementById('programacao')?.scrollIntoView({behavior:'smooth'}); }
function scrollInicio() { window.scrollTo({top:0,behavior:'smooth'}); }
function scrollComidas() { document.getElementById('comidas')?.scrollIntoView({behavior:'smooth'}); }
function scrollIngressos() { document.getElementById('ingressos')?.scrollIntoView({behavior:'smooth'}); }
function scrollGaleria() { document.getElementById('galeria')?.scrollIntoView({behavior:'smooth'}); }
function toggleMenu() { document.getElementById('navMenu')?.classList.toggle('ativo'); }

/* MODAIS */
function abrirLogin() { document.getElementById('loginModal')?.classList.add('ativo'); }
function fecharLogin() { document.getElementById('loginModal')?.classList.remove('ativo'); }
function abrirCheckout() { document.getElementById('checkoutModal')?.classList.add('ativo'); }
function fecharCheckout() { document.getElementById('checkoutModal')?.classList.remove('ativo'); }
function efetuarLogin() {
  const email = document.getElementById('login-email')?.value.trim();
  const senha = document.getElementById('login-senha')?.value.trim();
  if (!email || !senha) {
    alert('Preencha email e senha para entrar.');
    return;
  }
  alert(`Bem-vindo(a), ${email}! Seu acesso ao arraiá tá liberado.`);
  fecharLogin();
}
function confirmarCompra() {
  const nome = document.getElementById('checkout-nome')?.value.trim();
  const email = document.getElementById('checkout-email')?.value.trim();
  const telefone = document.getElementById('checkout-telefone')?.value.trim();
  const cpf = document.getElementById('checkout-cpf')?.value.trim();
  const totalText = document.getElementById('checkout-total')?.textContent || '0,00';
  const total = parseFloat(totalText.replace('.', '').replace(',', '.')) || 0;

  if (total <= 0) {
    alert('Adicione pelo menos um ingresso para finalizar a compra.');
    return;
  }
  if (!nome || !email || !telefone || !cpf) {
    alert('Preencha todos os dados para efetivar o pagamento.');
    return;
  }

  alert(`Compra finalizada com sucesso! Obrigado, ${nome}.`);
  document.getElementById('lgpd-checkout').textContent = 'Uai, seus dados tão guardado num baú seguro do nosso arraiá. A gente usa só pra te avisar das novidades, nada de sair espalhando por aí.';
}
function abrirGaleria(src) {
  document.getElementById('galeraModal').style.display = "flex";
  document.getElementById('imagemExpandida').src = src;
}
function fecharGaleria() { document.getElementById('galeraModal').style.display = "none"; }

/* CARRINHO SIMPLES */
let carrinho = { inteira: 0, meia: 0 };
function mudarQuantidade(tipo, delta) {
  carrinho[tipo] = Math.max(0, carrinho[tipo] + delta);
  document.getElementById(`qtd-${tipo}`).value = carrinho[tipo];
  atualizarCarrinho();
}
function atualizarCarrinho() {
  const total = carrinho.inteira + carrinho.meia;
  const valor = carrinho.inteira * 50 + carrinho.meia * 25;
  document.getElementById('total-qtde').textContent = total;
  document.getElementById('total-valor').textContent = valor.toFixed(2).replace('.', ',');
  document.getElementById('checkout-total').textContent = valor.toFixed(2).replace('.', ',');
}

/* ===== FOGUEIRA ANIMADA QUE SEGUE O MOUSE ===== */
const fogueiras = [];
let mouseX = 0, mouseY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function criarFogueira() {
  const container = document.getElementById('fogueira-container');
  if (!container) return;
  const fogueira = document.createElement('div');
  fogueira.className = 'fogueira-chama';
  fogueira.style.left = mouseX + 'px';
  fogueira.style.top = mouseY + 'px';
  
  const tamanho = Math.random() * 30 + 15;
  fogueira.style.width = tamanho + 'px';
  fogueira.style.height = tamanho + 'px';
  
  container.appendChild(fogueira);
  fogueiras.push(fogueira);
  
  setTimeout(() => {
    fogueira.remove();
    fogueiras.splice(fogueiras.indexOf(fogueira), 1);
  }, 1000);
}

setInterval(criarFogueira, 50);

/* ===== CORREIO ELEGANTE COM IA ===== */
const cantadasIA = [
  "Você é como o milho verde no vale: doce, fresco e a gente quer cada vez mais!",
  "Se você fosse comida típica, seria pamonha: envolvente, quentinha e feita com amor!",
  "Você brilha mais que vela de festa junina, e ilumina até meu sertão!",
  "Seu sorriso é mais doce que caldo de cana coado no coração!",
  "Você é o forró que falta na minha vida para dançar melhor!",
  "Se amor fosse terno de festa junina, você seria meu melhor!",
  "Você é a quadrilha que meu coração quer dançar a noite toda!",
  "Como a canjica quentinha em noite fria, você aquece meu peito!",
  "Seu riso é like a fogueira: quente, luminoso e cativante!",
  "Você é meu bandeirim no topo do meu festim de emoções!",
  "Se beleza fosse colheita, você seria o maior tesouro da roça!",
  "Você faz meu coração bater mais rápido que um forró de festa!"
];

function gerarCantada() {
  const para = document.getElementById('correio-para').value.trim();
  const tipo = document.getElementById('correio-tipo').value;
  const resultado = document.getElementById('correio-resultado');
  
  if (!para) {
    resultado.innerHTML = '<p style="color:#b22222;">⚠️ Digite o nome de quem receberá a cantada!</p>';
    return;
  }
  
  let cantada;
  if (tipo === 'auto') {
    cantada = cantadasIA[Math.floor(Math.random() * cantadasIA.length)];
  } else {
    const cantadasPorTipo = {
      '1': `Olha só ${para}: você é tão clássica quanto o forró, eternamente linda!`,
      '2': `${para}, você é meu sertão florido, minha esperança de colheita abençoada!`,
      '3': `${para}, se você fosse comida de festa, teríamos que abrir fila de novo!`,
      '4': `${para}, qual o segredo para ser tão perfeita quanto uma festa junina?`
    };
    cantada = cantadasPorTipo[tipo];
  }
  
  resultado.innerHTML = `
    <div class="cantada-box">
      <p class="para-quem">Para ${para} 💌</p>
      <p class="cantada-texto">"${cantada}"</p>
      <p class="assinado">~ Do Correio da Festa 🎉</p>
      <button class="btn-copy" onclick="copiarCantada('${cantada.replace(/'/g, "\\'")}')">📋 Copiar</button>
    </div>
  `;
}

function copiarCantada(texto) {
  navigator.clipboard.writeText(texto);
  alert('✨ Cantada copiada com sucesso!');
}

function abrirCorreio() { document.getElementById('correioModal')?.classList.add('ativo'); }
function fecharCorreio() { document.getElementById('correioModal')?.classList.remove('ativo'); }

/* ===== BARRACA DO BEIJO - FILA VIRTUAL ===== */
let filaBarraca = [];

function adicionarNaFila() {
  const nome = document.getElementById('barraca-nome').value.trim();
  const horario = document.getElementById('barraca-horario').value;
  
  if (!nome) {
    alert('Digite seu nome!');
    return;
  }

  if (!horario) {
    alert('Escolha um horário disponível!');
    return;
  }
  
  const pessoa = {
    id: Date.now(),
    nome: nome,
    horario: horario,
    posicao: filaBarraca.length + 1
  };
  
  filaBarraca.push(pessoa);
  document.getElementById('barraca-nome').value = '';
  removerHorarioDisponivel(horario);
  atualizarFilaUI();
  alert(`✅ ${nome}, você foi adicionado na fila! Posição: ${pessoa.posicao}`);
}

function removerHorarioDisponivel(horario) {
  const select = document.getElementById('barraca-horario');
  if (!select) return;
  const option = Array.from(select.options).find(o => o.value === horario);
  if (option) option.remove();
}

function restaurarHorarioDisponivel(horario) {
  const select = document.getElementById('barraca-horario');
  if (!select) return;
  if (Array.from(select.options).some(o => o.value === horario)) return;
  const option = document.createElement('option');
  option.value = horario;
  option.textContent = horario;
  select.appendChild(option);
  const options = Array.from(select.options).sort((a, b) => a.value.localeCompare(b.value));
  select.innerHTML = '';
  options.forEach(opt => select.appendChild(opt));
}

function atualizarFilaUI() {
  document.getElementById('fila-contador').textContent = filaBarraca.length;
  document.getElementById('fila-tempo').textContent = `~${filaBarraca.length * 5} min`;

  const status = document.getElementById('fila-status');
  if (filaBarraca.length > 0) {
    status.textContent = `Já tem ${filaBarraca.length} pessoa(s) agendada(s).`;
  } else {
    status.textContent = 'Nenhuma pessoa na fila ainda 😊';
  }
  
  const listaHTML = filaBarraca.map((p, i) => `
    <div class="pessoa-fila">
      <span class="posicao">#${i + 1}</span>
      <span class="nome">${p.nome}</span>
      <span class="horario">🕐 ${p.horario} (agendado)</span>
      <button class="btn-remover" onclick="removerDaFila(${p.id})">✕</button>
    </div>
  `).join('');
  
  document.getElementById('fila-pessoas').innerHTML = listaHTML || '<p style="color:#999;">Nenhuma pessoa na fila ainda 😊</p>';
}

function removerDaFila(id) {
  const pessoaRemovida = filaBarraca.find(p => p.id === id);
  filaBarraca = filaBarraca.filter(p => p.id !== id);
  if (pessoaRemovida) {
    restaurarHorarioDisponivel(pessoaRemovida.horario);
  }
  atualizarFilaUI();
}

function abrirBarraca() { 
  document.getElementById('barracaModal')?.classList.add('ativo');
  atualizarFilaUI();
}

function fecharBarraca() { document.getElementById('barracaModal')?.classList.remove('ativo'); }
