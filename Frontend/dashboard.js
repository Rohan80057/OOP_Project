document.addEventListener('DOMContentLoaded', () => {

    // --- GET LOGGED IN USER ---
    const loggedInUser = sessionStorage.getItem('loggedInUser');
    if (!loggedInUser) {
        // If no one is logged in, redirect back to the login page
        alert("You are not logged in. Redirecting to login page.");
        const currentPath = window.location.pathname;
        const newPath = currentPath.replace('dashboard.html', 'index.html').replace('//', '/');
        window.location.href = newPath;
        return; // Stop the rest of the script from running
    }

    console.log(`Welcome, ${loggedInUser}!`);
    const API_BASE_URL = 'http://localhost:7071';

    let state = { holdings: [], portfolioHistory: [] };

    // --- All other variables (no changes) ---
    const holdingsGrid = document.getElementById('holdingsGrid'); // etc.

    // --- DATA FETCHING (Now uses the logged-in user's email) ---
    const initializeDashboard = () => {
        fetch(`${API_BASE_URL}/api/portfolio/${loggedInUser}`) // <-- DYNAMIC URL
            .then(response => response.json())
            .then(data => {
                console.log("✅ Fetched portfolio for user:", data);
                state.holdings = data.holdings || []; // Handle empty portfolio
                state.portfolioHistory = generateFakeHistory();
                renderAll();
            })
            .catch(error => console.error('❌ Error fetching portfolio data:', error));
    };

    // --- TRANSACTION HANDLING (Now uses the logged-in user's email) ---
    const handleTransaction = (e) => {
        e.preventDefault();
        const type = transactionForm.transactionType.value;
        const symbol = document.getElementById('stockSymbol').value.toUpperCase();
        const quantity = parseFloat(document.getElementById('stockQuantity').value);
        const price = parseFloat(document.getElementById('tradePrice').value);
        
        if (!symbol || isNaN(quantity) || isNaN(price)) return alert('Please enter valid details.');

        const transactionData = { type, symbol, quantity, purchasePrice: price, currentPrice: price };

        fetch(`${API_BASE_URL}/api/transaction/${loggedInUser}`, { // <-- DYNAMIC URL
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transactionData),
        })
        .then(response => {
            if (!response.ok) return response.text().then(text => { throw new Error(text) });
            return response.json();
        })
        .then(updatedPortfolio => {
            console.log(`✅ Transaction successful for ${loggedInUser}`, updatedPortfolio);
            state.holdings = updatedPortfolio.holdings;
            renderAll();
            hideModal();
        })
        .catch(error => {
            console.error(`❌ Transaction error:`, error);
            alert(error.message);
        });
    };
    
    // --- All other functions and event listeners (no changes) ---
    const renderAll = () => { /* ... */ };
    const renderPortfolioChart = () => { /* ... */ };
    // ... and so on ...
    // To make this easy, the full code is below.
    const noStocksMessage = document.getElementById('no-stocks-message');
    const portfolioChartValue = document.getElementById('portfolio-chart-value');
    const portfolioChartPnl = document.getElementById('portfolio-chart-pnl');
    const holdingsCount = document.getElementById('holdingsCount');
    const modal = document.getElementById('transactionModal');
    const openModalBtn = document.getElementById('openTransactionModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const transactionForm = document.getElementById('transactionForm');
    let portfolioChart;
    const sparklineCharts = {};
    const formatCurrency = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
    function generateFakeHistory(days = 30) { const data = []; let value = 100000; for (let i = days; i > 0; i--) { const date = new Date(); date.setDate(date.getDate() - i); value *= 1 + (Math.random() - 0.48) * 0.05; data.push([date.getTime(), parseFloat(value.toFixed(2))]); } return data; }
    renderAll = () => { renderPortfolioChart(); renderHoldingsGrid(); if (!window.liveUpdateInterval) { simulateLiveUpdates(); } };
    renderPortfolioChart = () => { const totalValue = state.holdings.reduce((acc, h) => acc + h.quantity * h.currentPrice, 0); const startValue = state.portfolioHistory.length ? state.portfolioHistory[0][1] : 0; const pnl = totalValue - startValue; const pnlPercent = startValue ? (pnl / startValue) * 100 : 0; const isPositive = pnl >= 0; portfolioChartValue.textContent = formatCurrency(totalValue); portfolioChartPnl.innerHTML = `<i class="fas ${isPositive ? 'fa-caret-up' : 'fa-caret-down'}"></i><span>${formatCurrency(pnl)} (${pnlPercent.toFixed(2)}%)</span>`; portfolioChartPnl.className = `chart-pnl ${isPositive ? 'positive' : 'negative'}`; const options = { series: [{ name: 'Portfolio Value', data: state.portfolioHistory }], chart: { type: 'area', height: 250, toolbar: { show: false }, zoom: { enabled: false } }, colors: [isPositive ? '#238636' : '#DA3633'], dataLabels: { enabled: false }, stroke: { width: 2, curve: 'smooth' }, fill: { type: 'gradient', gradient: { shade: 'dark', type: 'vertical', shadeIntensity: 0.5, opacityFrom: 0.7, opacityTo: 0.1 } }, xaxis: { type: 'datetime', labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } }, yaxis: { show: false }, grid: { show: false }, tooltip: { theme: 'dark', x: { format: 'MMM dd, yyyy' }, y: { formatter: (val) => formatCurrency(val) } }, }; if (portfolioChart) { portfolioChart.updateOptions(options); } else { portfolioChart = new ApexCharts(document.querySelector("#portfolioChart"), options); portfolioChart.render(); } };
    const renderHoldingsGrid = () => { holdingsGrid.innerHTML = ''; if (state.holdings.length === 0) { noStocksMessage.classList.remove('hidden'); holdingsGrid.classList.add('hidden'); holdingsCount.textContent = 0; return; } noStocksMessage.classList.add('hidden'); holdingsGrid.classList.remove('hidden'); holdingsCount.textContent = state.holdings.length; state.holdings.forEach(stock => { const totalValue = stock.quantity * stock.currentPrice; const pnl = (stock.currentPrice - stock.purchasePrice) * stock.quantity; const isPositive = pnl >= 0; const card = document.createElement('div'); card.className = 'stock-card card'; card.id = `stock-${stock.symbol}`; card.innerHTML = `<div class="stock-card-header"><div class="stock-info"><span class="symbol">${stock.symbol}</span><span class="company-name">${stock.companyName}</span></div><div class="stock-pnl ${isPositive ? 'positive' : 'negative'}">${isPositive ? '+' : ''}${formatCurrency(pnl)}</div></div><div class="stock-card-body"><div class="stock-value"><span class="value">${formatCurrency(totalValue)}</span><span class="quantity">${stock.quantity} shares @ ${formatCurrency(stock.currentPrice)}</span></div><div class="sparkline-container" id="spark-${stock.symbol}"></div></div>`; holdingsGrid.appendChild(card); renderSparkline(stock, isPositive); }); };
    const renderSparkline = (stock, isPositive) => { const options = { series: [{ data: generateFakeHistory(10).map(d => d[1]) }], chart: { type: 'line', height: 40, width: 100, sparkline: { enabled: true } }, colors: [isPositive ? '#238636' : '#DA3633'], stroke: { width: 2, curve: 'smooth' }, tooltip: { enabled: false }, }; if (sparklineCharts[stock.symbol]) { sparklineCharts[stock.symbol].updateOptions(options); } else { sparklineCharts[stock.symbol] = new ApexCharts(document.querySelector(`#spark-${stock.symbol}`), options); sparklineCharts[stock.symbol].render(); } };
    const simulateLiveUpdates = () => { window.liveUpdateInterval = setInterval(() => { const symbolsToUpdate = []; state.holdings.forEach(stock => { const change = (Math.random() - 0.5) * (stock.currentPrice * 0.01); stock.currentPrice += change; symbolsToUpdate.push({ symbol: stock.symbol, change }); }); renderHoldingsGrid(); symbolsToUpdate.forEach(update => { const card = document.getElementById(`stock-${update.symbol}`); if (card) { const flashClass = update.change >= 0 ? 'price-flash-green' : 'price-flash-red'; card.classList.add(flashClass); setTimeout(() => card.classList.remove(flashClass), 1000); } }); renderPortfolioChart(); }, 2000); };
    const showModal = () => modal.classList.remove('hidden'); const hideModal = () => { modal.classList.add('hidden'); transactionForm.reset(); };
    openModalBtn.addEventListener('click', showModal); closeModalBtn.addEventListener('click', hideModal); transactionForm.addEventListener('submit', handleTransaction); modal.addEventListener('click', (e) => { if (e.target === modal) hideModal(); }); document.getElementById('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem('loggedInUser'); window.location.href = 'index.html'; });
    
    initializeDashboard();
});