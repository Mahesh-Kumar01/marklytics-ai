import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Charts({ marks }) {
  const labels = ["Math", "Science", "English"];
  const values = [marks.math, marks.science, marks.english];

  const barData = {
    labels,
    datasets: [
      {
        label: "Marks",
        data: values,
        borderRadius: 8,
        backgroundColor: ["#5b8cff", "#6ed7b8", "#f7b267"]
      }
    ]
  };

  const pieData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: ["#5b8cff", "#6ed7b8", "#f7b267"],
        borderColor: "transparent"
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "rgba(120,120,120,1)"
        }
      }
    }
  };

  return (
    <section className="card chart-card">
      <h2>Visual Analysis</h2>
      <div className="chart-grid">
        <div className="chart-box">
          <h3>Subject Marks</h3>
          <div className="chart-wrap">
            <Bar data={barData} options={options} />
          </div>
        </div>
        <div className="chart-box">
          <h3>Percentage Distribution</h3>
          <div className="chart-wrap">
            <Pie data={pieData} options={options} />
          </div>
        </div>
      </div>
    </section>
  );
}

