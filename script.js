const allButtons = document.querySelectorAll('.details-btn');

for (let i = 0; i < allButtons.length; i++)
{
    const button = allButtons[i];

    button.addEventListener('click', function()
    {
        const detailsBlock = button.nextElementSibling;

        if(detailsBlock.style.display === 'none')
        {
            detailsBlock.style.display = 'block';
            button.textContent = 'Скрыть';
        }
        else
        {
            detailsBlock.style.display = 'none';
            button.textContent = 'Подробнее';
        }
    });

    button.addEventListener('mouseover', function()
    {
        button.style.backgroundColor = '#C93640';   
    });

    button.addEventListener('mouseout', function()
    {
        button.style.backgroundColor = '#E34850';
    });
}

console.log('работает');

//лаба 5
document.addEventListener('DOMContentLoaded', function()
{
    console.log('Страница загружена');

    waitForFirebase();
});

function waitForFirebase()
{
    if(window.firebaseReady && window.db)
    {
        console.log('Firebase готов, начинается загрузка игр');
        loadGames();
    }
    else
    {
        setTimeout(waitForFirebase, 100);
    }
}

//загрузка из файрстор
async function loadGames()
{
    showSkeletons();
    try
    {
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');

        const gamesCollection = collection(window.db, 'games');
        console.log('Запрашиваем игры из коллекции games');

        const querySnapshot = await getDocs(gamesCollection);
        console.log('Получено документов:', querySnapshot.size);

        const games = [];
        querySnapshot.forEach(function (doc)
        {
            games.push(
            {
                id: doc.id,
                ...doc.data()
            });
        });

        console.log('Игры:', games);

        renderGames(games);
    }    
    catch(error)
    {
        console.error('Ошибка при загрузке игр:', error);
        showError();
    }
}

//отрисовка карточек
function renderGames(games)
{
    const container = document.getElementById('games-container');

    container.innerHTML = '';

    if(games.length === 0)
    {
        container.innerHTML = '<p>Пока нет игр в базе данных</p>';
        return;
    }

    games.forEach(function (game)
    {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.setAttribute('data-id', game.id);
        
        card.innerHTML = `
            <img src="${game.imageUrl || 'https://via.placeholder.com/280x150'}"
                alt="${game.title}"
                class="game-image">
            <h3 class ="game-title">${game.title}</h3>
            <p class="game-short">Жанр: ${game.genre}</p>
            <p class="game-releaseDate">Дата выхода: ${game.releaseDate}</p>
            <p class="game-rating">Рейтинг: ${game.rating}/10</p>

            <!--кнопки управления-->
            <div class="card-actions">
                <button class="edit-btn" data-id="${game.id}">Изменить</button>
                <button class="delete-btn" data-id="${game.id}">Удалить</button>
            </div>
        `;

        container.appendChild(card);
    });

    attachCardHandlers();

    console.log('Отрисовано карточек:', games.length);
}

//сообщение об ошибке
function showError()
{
    const container = document.getElementById('games-container');
    container.innerHTML = `
        <p style="color: red;">
            Ошибка загрузки игр. Проверьте консоль (F12).
        </p>
        `;
}

//лаба 6
//перенес в admin.js

//лаба 7
//функиця удаления
async function deleteGame(id)
{
    console.log('Удаляем игру с ID:', id);
    
    const confirmed = confirm('Вы уверены, что хотите удалить эту игру?');
    if(!confirmed)
    {
        console.log('Удаление отменено');
        return;
    }

    try 
    {
        const { doc, deleteDoc } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');

        await deleteDoc(doc(window.db, 'games', id));

        console.log('Игра удалена!');
        alert('Игра успешно удалена!');

        const cardToRemove = document.querySelector(`.game-card[data-id="${id}"]`);
        if (cardToRemove)
        {
            cardToRemove.style.transition = 'opacity 0.3s, transform 0.3s';
            cardToRemove.style.opacity = '0';
            cardToRemove.style.transform = 'scale(0.8)';
            
            setTimeout(function()
            {
                cardToRemove.remove();
                console.log('✅ Карточка удалена из DOM');
            }, 300);
        }
    }
    catch (error)
    {
        console.error('Ошибка удаления:', error);
        alert('Ошибка при удалении: ' + error.message);
    }
}

async function openEditModal(id)
{
    console.log('Открываем редактирование для ID:', id);
    
    try
    {
        const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');

        const docSnap = await getDoc(doc(window.db, 'games', id));

        if (!docSnap.exists())
        {
            alert('Игра не найдена');
            return;
        }

        const game = docSnap.data();
        console.log('Текущие данные:', game);

        document.getElementById('edit-id').value = id;
        document.getElementById('edit-title').value = game.title || '';
        document.getElementById('edit-genre').value = game.genre || '';
        document.getElementById('edit-releaseDate').value = game.releaseDate || '';
        document.getElementById('edit-rating').value = game.rating || 0;
        document.getElementById('edit-imageUrl').value = game.imageUrl || '';

        document.getElementById('edit-modal').classList.add('active');
    }

    catch (error)
    {
        console.error('Ошибка:', error);
        alert('Ошибка загрузки данных: ' + error.message);
    }
}

//обработчики на кнопки карточек

function attachCardHandlers()
{
    const deleteButtons = document.querySelectorAll('.delete-btn');
    deleteButtons.forEach(function(button)
    {
        button.addEventListener('click', function(event)
        {
            event.stopPropagation();
            const gameId = button.getAttribute('data-id');
            deleteGame(gameId);
        });
    });

    const editButtons = document.querySelectorAll('.edit-btn');
    editButtons.forEach(function(button)
    {
        button.addEventListener('click', function(event)
        {
            event.stopPropagation();
            const gameId = button.getAttribute('data-id');
            openEditModal(gameId);
        });
    });
}

//обработка формы редактирования

document.addEventListener('DOMContentLoaded', function()
{ 
    const editForm = document.getElementById('edit-form');
    const modal = document.getElementById('edit-modal');
    const cancelBtn = document.getElementById('cancel-edit');
    
    if (editForm) {
        editForm.addEventListener('submit', async function(event)
        {
            event.preventDefault();
            
            const id = document.getElementById('edit-id').value;
            const title = document.getElementById('edit-title').value.trim();
            const genre = document.getElementById('edit-genre').value.trim();
            const releaseDate = document.getElementById('edit-releaseDate').value;
            const rating = parseFloat(document.getElementById('edit-rating').value);
            const imageUrl = document.getElementById('edit-imageUrl').value.trim();
            
            if (!title || !genre || isNaN(rating))
            {
                alert('Заполните все обязательные поля!');
                return;
            }
            
            try
            {
                const { doc, updateDoc } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
                
                await updateDoc(doc(window.db, 'games', id),
                {
                    title: title,
                    genre: genre,
                    releaseDate: releaseDate,
                    rating: rating,
                    imageUrl: imageUrl
                });
                
                console.log('Игра обновлена!');
                alert('Игра успешно обновлена!');
                
                modal.classList.remove('active');
                editForm.reset();
                
                loadGames();
            }
            catch (error)
            {
                console.error('Ошибка обновления:', error);
                alert('Ошибка при обновлении: ' + error.message);
            }
        });
    }
    
    if (cancelBtn)
    {
        cancelBtn.addEventListener('click', function() {
            modal.classList.remove('active');
            editForm.reset();
        });
    }
    
    if (modal)
    {
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.classList.remove('active');
                editForm.reset();
            }
        });
    }
    
    document.addEventListener('keydown', function(event) 
    {
        if (event.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
            editForm.reset();
        }
    });
});

//лаба 8
document.addEventListener('DOMContentLoaded', function()
{
    const loginBtn = document.getElementById('login-btn');
    const authModal = document.getElementById('auth-modal');
    const modalClose = document.getElementById('modal-close');
    const userMenu = document.getElementById('user-menu');
    
    if (loginBtn)
    {
        loginBtn.addEventListener('click', function()
        {
            authModal.classList.add('active');
            console.log('Открыто модальное окно аутентификации');
        });
    }
    
    
    if (modalClose)
    {
        modalClose.addEventListener('click', function()
        {
            authModal.classList.remove('active');
        });
    }
    
    if (authModal)
    {
        authModal.addEventListener('click', function(event)
        {
            if (event.target === authModal)
            {
                authModal.classList.remove('active');
            }
        });
    }
    
    document.addEventListener('keydown', function(event)
    {
        if (event.key === 'Escape' && authModal.classList.contains('active'))
        {
            authModal.classList.remove('active');
        }
    });
    
    const tabs = document.querySelectorAll('.auth-tab');
    tabs.forEach(function(tab)
    {
        tab.addEventListener('click', function()
        {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabName = tab.getAttribute('data-tab');
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            document.getElementById(tabName + '-form').classList.add('active');
        });
    });
    
    const registerForm = document.getElementById('register-form');
    if (registerForm)
    {
        registerForm.addEventListener('submit', async function(event)
        {
            event.preventDefault();
            
            const name = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            
            try
            {
                const { createUserWithEmailAndPassword, updateProfile } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');
                
                const userCredential = await createUserWithEmailAndPassword(window.auth, email, password);
                
                await updateProfile(userCredential.user,
                {
                    displayName: name
                });
                
                console.log('Регистрация успешна:', userCredential.user.email);
                alert('Вы успешно зарегистрированы!');
                
                registerForm.reset();
                authModal.classList.remove('active');
                
            }
            catch (error) {
                console.error('Ошибка регистрации:', error);
                handleAuthError(error);
            }
        });
    }
    
    const loginForm = document.getElementById('login-form');
    if (loginForm)
    {
        loginForm.addEventListener('submit', async function(event)
        {
            event.preventDefault();
            
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            
            try
            {
                const { signInWithEmailAndPassword } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');
                
                const userCredential = await signInWithEmailAndPassword(window.auth, email, password);
                
                console.log('Вход выполнен:', userCredential.user.email);
                alert('Вы успешно вошли!');
                
                loginForm.reset();
                authModal.classList.remove('active');
                
            }
            catch (error)
            {
                console.error('Ошибка входа:', error);
                handleAuthError(error);
            }
        });
    }
    
    
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn)
    {
        logoutBtn.addEventListener('click', async function()
        {
            try
            {
                const { signOut } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');
                
                await signOut(window.auth);
                console.log('Выход выполнен');
                alert('Вы вышли из аккаунта');
                
            }
            catch (error)
            {
                console.error('Ошибка выхода:', error);
            }
        });
    }
    
    waitForAuthForModal();
    
});

function waitForAuthForModal()
{
    if (window.firebaseReady && window.auth)
    {
        trackAuthStateForModal();
    }
    else
    {
        setTimeout(waitForAuthForModal, 100);
    }
}


async function trackAuthStateForModal()
{
    const { onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js');

    const ADMIN_EMAIL = 'alexey06@mail.ru';
    
    onAuthStateChanged(window.auth, function(user)
    {
        const loginBtn = document.getElementById('login-btn');
        const userMenu = document.getElementById('user-menu');
        const addGameWrapper = document.getElementById('add-game-wrapper');
        const adminLink = document.getElementById('admin-link'); //добавил от себя

        const isAdmin = !!(user && user.email === ADMIN_EMAIL); //добавил от себя

        if (adminLink) //добавил от себя
        {
            adminLink.style.display = isAdmin ? 'block' : 'none'; //добавил от себя
        }

        document.body.classList.toggle('is-admin', isAdmin); //добавил от себя
        
        if (user)
        {
            console.log('Пользователь авторизован:', user.email);
            
            loginBtn.style.display = 'none';
            userMenu.style.display = 'flex';
            
            document.getElementById('user-display-name').textContent = 
                user.displayName || user.email.split('@')[0];
            
            if (addGameWrapper)
            {
                addGameWrapper.style.display = 'block';
            }
            
        }
        else
        {

            console.log('Пользователь не авторизован');
            
            loginBtn.style.display = 'block';
            userMenu.style.display = 'none';
            
            if (addGameWrapper)
            {
                addGameWrapper.style.display = 'none';
            }
        }
    });
}

function handleAuthError(error)
{
    switch (error.code)
    {
        case 'auth/email-already-in-use':
            alert('Этот email уже используется');
            break;
        case 'auth/invalid-email':
            alert('Неверный формат email');
            break;
        case 'auth/weak-password':
            alert('Пароль слишком простой (мин. 6 символов)');
            break;
        case 'auth/user-not-found':
            alert('Пользователь не найден');
            break;
        case 'auth/wrong-password':
            alert('Неверный пароль');
            break;
        case 'auth/invalid-credential':
            alert('Неверный email или пароль');
            break;
        default:
            alert('Ошибка: ' + error.message);
    }
}

//лаба 9
//загрузка топ 10
async function loadLeaderboard(gameFilter)
{
    const tbody = document.getElementById('leaderboard-body');
    if (!tbody) return;
    
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Загрузка...</td></tr>';
    
    try
    {
        const { collection, query, orderBy, limit, where, getDocs } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
        let q;
        if (gameFilter)
        {
            q = query(
                collection(window.db, 'scores'),
                where('gameTitle', '==', gameFilter),
                orderBy('score', 'desc'),
                limit(10)
            );
        }
        else
        {
            q = query(
                collection(window.db, 'scores'),
                orderBy('score', 'desc'),
                limit(10)
            );
        }
        
        const querySnapshot = await getDocs(q);
        
        const scores = [];
        querySnapshot.forEach(function(doc)
        {
            scores.push(doc.data());
        });
        
        console.log('Загружено рекордов:', scores.length);
        
        renderLeaderboard(scores);
        
    }
    catch (error)
    {
        console.error('Ошибка загрузки лидерборда:', error);
        
        // Если нужен индекс — показываем ссылку
        if (error.message && error.message.includes('index'))
        {
            tbody.innerHTML = `
                <tr><td colspan="4" style="text-align: center; color: #e74c3c;">
                    Требуется создать индекс в Firestore.<br>
                    Проверь консоль (F12) и перейди по ссылке.
                </td></tr>
            `;
        }
        else
        {
            tbody.innerHTML = `
                <tr><td colspan="4" style="text-align: center; color: #e74c3c;">
                    Ошибка загрузки: ${error.message}
                </td></tr>
            `;
        }
    }
}

//отрисовка таблицы

function renderLeaderboard(scores)
{
    const tbody = document.getElementById('leaderboard-body');
    
    if (scores.length === 0)
    {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Пока нет рекордов</td></tr>';
        return;
    }
    
    const medals = ['🥇', '🥈', '🥉'];
    
    tbody.innerHTML = '';
    
    scores.forEach(function(score, index)
    {
        const tr = document.createElement('tr');
        
        const place = index < 3 ? medals[index] + ' ' + (index + 1) : index + 1;
        
        tr.innerHTML = `
            <td><strong>${place}</strong></td>
            <td>${score.playerName}</td>
            <td><strong>${score.score.toLocaleString()}</strong></td>
            <td>${score.gameTitle}</td>
        `;
        
        tbody.appendChild(tr);
    });
}


document.addEventListener('DOMContentLoaded', function()
{
    const scoreForm = document.getElementById('score-form');
    
    if (scoreForm)
    {
        scoreForm.addEventListener('submit', async function(event)
        {
            event.preventDefault();
            
            const playerName = document.getElementById('player-name').value.trim();
            const score = parseInt(document.getElementById('player-score').value);
            const gameTitle = document.getElementById('game-title').value;
            
            if (!playerName || isNaN(score) || !gameTitle)
            {
                alert('Заполните все поля!');
                return;
            }
            
            try
            {
                const { collection, addDoc } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
                await addDoc(collection(window.db, 'scores'),
                {
                    playerName: playerName,
                    score: score,
                    gameTitle: gameTitle,
                    createdAt: new Date()
                });
                
                console.log('Рекорд добавлен!');
                alert('Рекорд успешно добавлен!');
                
                scoreForm.reset();

                const filter = document.getElementById('leaderboard-game-filter').value;
                loadLeaderboard(filter);
                
            }
            catch (error)
            {
                console.error('Ошибка:', error);
                alert('Ошибка: ' + error.message);
            }
        });
    }
    
    const gameFilter = document.getElementById('leaderboard-game-filter');
    if (gameFilter)
    {
        gameFilter.addEventListener('change', function()
        {
            loadLeaderboard(this.value);
        });
    }
    
    setTimeout(function()
    {
        if (window.firebaseReady)
        {
            loadLeaderboard('');
        }
        else
        {
            setTimeout(arguments.callee, 100);
        }
    }, 500);
});

//лаба 11
let allGames = [];

async function loadAllGames()
{
    try
    {
        const { collection, getDocs } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
        
        const querySnapshot = await getDocs(collection(window.db, 'games'));
        
        allGames = [];
        querySnapshot.forEach(function(doc)
        {
            allGames.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        console.log('Загружено игр:', allGames.length);
        applyFilters();
        
    }
    catch (error)
    {
        console.error('Ошибка загрузки:', error);
    }
}

function applyFilters()
{
    const searchText = document.getElementById('search-input')?.value.toLowerCase().trim() || '';
    const genreFilter = document.getElementById('genre-filter')?.value || '';
    const ratingFilter = parseFloat(document.getElementById('rating-filter')?.value) || 0;
    const sortFilter = document.getElementById('sort-filter')?.value || 'default';
    
    let filtered = [...allGames];
    
    if (searchText) {
        filtered = filtered.filter(g => g.title.toLowerCase().includes(searchText) || g.genre.toLowerCase().includes(searchText));
    }
    
    if (genreFilter)
    {
        filtered = filtered.filter(g => g.genre === genreFilter);
    }
    
    if (ratingFilter > 0)
    {
        filtered = filtered.filter(g => parseFloat(g.rating) >= ratingFilter);
    }
    
    switch (sortFilter)
    {
        case 'rating-desc':
            filtered.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
            break;
        case 'rating-asc':
            filtered.sort((a, b) => parseFloat(a.rating) - parseFloat(b.rating));
            break;
        case 'title-asc':
            filtered.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title-desc':
            filtered.sort((a, b) => b.title.localeCompare(a.title));
            break;
    }
    
    document.getElementById('results-count').textContent = `Найдено: ${filtered.length}`;
    renderGames(filtered);
    
    console.log('Фильтры применены. Найдено:', filtered.length);
}

document.addEventListener('DOMContentLoaded', function()
{
    document.getElementById('search-input')?.addEventListener('input', applyFilters);
    document.getElementById('genre-filter')?.addEventListener('change', applyFilters);
    document.getElementById('rating-filter')?.addEventListener('input', applyFilters);
    document.getElementById('sort-filter')?.addEventListener('change', applyFilters);
    
    document.getElementById('reset-filters')?.addEventListener('click', function()
    {
        document.getElementById('search-input').value = '';
        document.getElementById('genre-filter').value = '';
        document.getElementById('rating-filter').value = '';
        document.getElementById('sort-filter').value = 'default';
        applyFilters();
    });
    
    setTimeout(function()
    {
        if (window.firebaseReady)
        {
            loadAllGames();
        }
    }, 500);
});

//лаба 11

document.addEventListener('DOMContentLoaded', () => 
{
    const burgerToggle = document.getElementById('burger-toggle');
    const navItems = document.querySelectorAll('.main-nav a, .main-nav button');

    navItems.forEach(item =>
    {
        item.addEventListener('click', () => 
        {
            burgerToggle.checked = false;
        });
    });
});

function showSkeletons(count = 3)
{
    const container = document.getElementById('games-container');
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++)
    {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-card';
        skeleton.innerHTML = `
            <div class="skeleton skeleton-image"></div>
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
        `;
        container.appendChild(skeleton);
    }
}





