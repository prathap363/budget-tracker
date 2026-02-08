import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';

Chart.register(...registerables);

interface Expense {
  id?: number;
  date: string;
  category: string;
  amount: number;
  description: string;
}

interface Income {
  id?: number;
  date: string;
  source: string;
  amount: number;
  description: string;
}

interface Savings {
  id?: number;
  date: string;
  account_type: string;
  amount: number;
  description: string;
}

interface Projection {
  id: number;
  account_type: string;
  current_balance: number;
  annual_return_rate: number;
  monthly_contribution: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Budget Tracker';
  apiUrl = '/api';
  currentTheme = 'light';
  activeTab = 'dashboard';
  
  expenses: Expense[] = [];
  income: Income[] = [];
  savings: Savings[] = [];
  projections: Projection[] = [];
  
  newExpense: Expense = { date: '', category: '', amount: 0, description: '' };
  newIncome: Income = { date: '', source: '', amount: 0, description: '' };
  newSavings: Savings = { date: '', account_type: '', amount: 0, description: '' };
  
  expenseCategories = [
    'Rent', 'Line of Credit', 'Car Insurance', 'AkhilaCar Insurance',
    'PrathapChildCare', 'Gym', 'Subscription/YoutubePrime', 'Electricity',
    'Gas', 'General', 'Grocery', 'Food', 'Maintenance or repairs',
    'Appreal', 'Gifts', 'Events'
  ];
  
  incomeSources = ['Salary', 'Investment Returns'];
  savingsAccounts = ['TFSA', 'RESP', 'RRSP'];
  
  totalExpenses = 0;
  totalIncome = 0;
  totalSavings = 0;
  
  expenseChart: Chart | null = null;
  trendChart: Chart | null = null;
  projectionChart: Chart | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    console.log('Budget Tracker initialized');
    this.setToday();
    this.loadData();
  }

  setToday() {
    const today = new Date().toISOString().split('T')[0];
    this.newExpense.date = today;
    this.newIncome.date = today;
    this.newSavings.date = today;
  }

  loadData() {
    this.loadExpenses();
    this.loadIncome();
    this.loadSavings();
    this.loadProjections();
    this.loadAnalytics();
  }

  loadExpenses() {
    this.http.get<Expense[]>(`${this.apiUrl}/expenses`).subscribe({
      next: (data) => {
        this.expenses = data;
        this.updateExpenseChart();
      },
      error: (error) => console.error('Error loading expenses:', error)
    });
  }

  loadIncome() {
    this.http.get<Income[]>(`${this.apiUrl}/income`).subscribe({
      next: (data) => {
        this.income = data;
        this.updateTrendChart();
      },
      error: (error) => console.error('Error loading income:', error)
    });
  }

  loadSavings() {
    this.http.get<Savings[]>(`${this.apiUrl}/savings`).subscribe({
      next: (data) => {
        this.savings = data;
      },
      error: (error) => console.error('Error loading savings:', error)
    });
  }

  loadProjections() {
    this.http.get<Projection[]>(`${this.apiUrl}/projections`).subscribe({
      next: (data) => {
        console.log('Projections loaded:', data);
        this.projections = data.map(proj => ({
          ...proj,
          current_balance: +proj.current_balance,
          annual_return_rate: +proj.annual_return_rate,
          monthly_contribution: +proj.monthly_contribution
        }));
        this.updateProjectionChart();
      },
      error: (error) => console.error('Error loading projections:', error)
    });
  }

  loadAnalytics() {
    this.http.get<any>(`${this.apiUrl}/analytics/summary`).subscribe({
      next: (data) => {
        this.totalExpenses = data.totalExpenses;
        this.totalIncome = data.totalIncome;
        this.totalSavings = data.totalSavings;
      },
      error: (error) => console.error('Error loading analytics:', error)
    });
  }

  addExpense() {
    if (!this.newExpense.category) {
      alert('Please select a category');
      return;
    }
    if (!this.newExpense.amount || this.newExpense.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    this.http.post(`${this.apiUrl}/expenses`, this.newExpense).subscribe({
      next: () => {
        alert('Expense added successfully!');
        this.loadData();
        this.newExpense = { 
          date: new Date().toISOString().split('T')[0], 
          category: '', 
          amount: 0, 
          description: '' 
        };
      },
      error: (error) => {
        console.error('Error adding expense:', error);
        alert('Error adding expense');
      }
    });
  }

  deleteExpense(id: number) {
    if (confirm('Are you sure you want to delete this expense?')) {
      this.http.delete(`${this.apiUrl}/expenses/${id}`).subscribe({
        next: () => this.loadData(),
        error: (error) => console.error('Error deleting expense:', error)
      });
    }
  }

  addIncome() {
    if (!this.newIncome.source) {
      alert('Please select a source');
      return;
    }
    if (!this.newIncome.amount || this.newIncome.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    this.http.post(`${this.apiUrl}/income`, this.newIncome).subscribe({
      next: () => {
        alert('Income added successfully!');
        this.loadData();
        this.newIncome = { 
          date: new Date().toISOString().split('T')[0], 
          source: '', 
          amount: 0, 
          description: '' 
        };
      },
      error: (error) => {
        console.error('Error adding income:', error);
        alert('Error adding income');
      }
    });
  }

  deleteIncome(id: number) {
    if (confirm('Are you sure you want to delete this income?')) {
      this.http.delete(`${this.apiUrl}/income/${id}`).subscribe({
        next: () => this.loadData(),
        error: (error) => console.error('Error deleting income:', error)
      });
    }
  }

  addSavings() {
    if (!this.newSavings.account_type) {
      alert('Please select an account type');
      return;
    }
    if (!this.newSavings.amount || this.newSavings.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    
    this.http.post(`${this.apiUrl}/savings`, this.newSavings).subscribe({
      next: () => {
        alert('Savings added successfully!');
        this.loadData();
        this.newSavings = { 
          date: new Date().toISOString().split('T')[0], 
          account_type: '', 
          amount: 0, 
          description: '' 
        };
      },
      error: (error) => {
        console.error('Error adding savings:', error);
        alert('Error adding savings');
      }
    });
  }

  deleteSavings(id: number) {
    if (confirm('Are you sure you want to delete this savings contribution?')) {
      this.http.delete(`${this.apiUrl}/savings/${id}`).subscribe({
        next: () => {
          alert('Savings deleted successfully!');
          this.loadData();
        },
        error: (error) => console.error('Error deleting savings:', error)
      });
    }
  }

  updateProjection(projection: Projection) {
    this.http.put(`${this.apiUrl}/projections/${projection.id}`, projection).subscribe({
      next: () => {
        alert('Projection updated successfully!');
        this.loadProjections();
      },
      error: (error) => {
        console.error('Error updating projection:', error);
        alert('Error updating projection');
      }
    });
  }

  calculateProjection(proj: Projection, years: number): number {
    const currentBalance = +proj.current_balance;
    const annualRate = +proj.annual_return_rate;
    const monthlyContribution = +proj.monthly_contribution;
    
    const monthlyRate = annualRate / 100 / 12;
    const months = years * 12;
    let balance = currentBalance;
    
    for (let i = 0; i < months; i++) {
      balance = balance * (1 + monthlyRate) + monthlyContribution;
    }
    
    return balance;
  }

  updateExpenseChart() {
    const ctx = document.getElementById('expenseChart') as HTMLCanvasElement;
    if (!ctx) return;

    const categoryTotals: { [key: string]: number } = {};
    this.expenses.forEach(exp => {
      const amount = +exp.amount;
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + amount;
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    if (labels.length === 0) return;

    if (this.expenseChart) {
      this.expenseChart.destroy();
    }

    this.expenseChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384',
            '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'
          ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'right' },
          title: { display: true, text: 'Expenses by Category' }
        }
      }
    });
  }

  updateTrendChart() {
    const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.trendChart) {
      this.trendChart.destroy();
    }

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const expenseData = [1200, 1500, 1300, 1600, 1400, 1550];
    const incomeData = [5000, 5250, 5000, 5500, 5200, 5300];

    this.trendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            borderColor: '#4BC0C0',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            tension: 0.4
          },
          {
            label: 'Expenses',
            data: expenseData,
            borderColor: '#FF6384',
            backgroundColor: 'rgba(255, 99, 132, 0.2)',
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          title: { display: true, text: 'Income vs Expenses Trend' }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  updateProjectionChart() {
    const ctx = document.getElementById('projectionChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.projections.length === 0) return;

    if (this.projectionChart) {
      this.projectionChart.destroy();
    }

    const years = [0, 5, 10, 15, 20, 25, 30];
    const datasets = this.projections.map((proj, idx) => {
      const colors = ['#FF6384', '#36A2EB', '#FFCE56'];
      return {
        label: proj.account_type,
        data: years.map(y => this.calculateProjection(proj, y)),
        borderColor: colors[idx % colors.length],
        backgroundColor: colors[idx % colors.length] + '33',
        tension: 0.4
      };
    });

    this.projectionChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years.map(y => `${y} years`),
        datasets: datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          title: { display: true, text: 'Investment Growth Projections' }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value: any) {
                return '$' + value.toLocaleString();
              }
            }
          }
        }
      }
    });
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : this.currentTheme === 'dark' ? 'blue' : 'light';
  }

  setTab(tab: string) {
    this.activeTab = tab;
    setTimeout(() => {
      if (tab === 'dashboard') {
        this.updateExpenseChart();
        this.updateTrendChart();
      } else if (tab === 'projections') {
        this.updateProjectionChart();
      }
    }, 100);
  }
}