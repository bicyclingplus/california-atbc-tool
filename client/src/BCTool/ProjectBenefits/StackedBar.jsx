import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Bar } from 'react-chartjs-2';

import { readableNumber } from '../helpers/formatting';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels,
);

const StackedBar = (props) => {

  const {
    data,
    colors,
  } = props;

  return (
    <div style={{
      position: "relative",
      height: "350px",
      width: "100%",
    }}>
      <Bar
        options={{
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              stacked: true,
              grid: {
                display: false,
              },
            },
            y: {
              stacked: true,
              grid: {
                display: false,
              },
              ticks: {
                count: 5,
              }
            },
          },
          plugins: {
            legend: {
              align: 'start',
              labels: {
                usePointStyle: true,
                boxWidth: 8,
                boxHeight: 8,
                padding: 15,
              }
            },
            datalabels: {
              font: {
                weight: 'bold',
              },
              formatter: value => readableNumber(value),
              display: context => {
                const value = context.dataset.data[context.dataIndex];

                // the other datasets besides existing will be 0 for the
                // existing stacked bar, so zero height, don't display
                // the label for these
                if(value <= 0) return false;

                // for small values the height of the bar will be too
                // small to accomodate the label, don't display the
                // label for these (mouseover still works)
                const scale = context.chart.scales.y;
                const range = scale.max - scale.min;
                const height = (context.chart.height / range) * value;

                return height > 20;
              },
              color: context => {
                // light bkgd -> dark text #1d2939
                // dark bkgd -> light text #ffffff
                if(context.datasetIndex === 0) return "#1d2939";
                return "#ffffff";
              },
            },
            tooltip: {
              boxPadding: 5,
              callbacks: {
                label: context => `${context.dataset.label}: ${readableNumber(context.parsed.y, 0)}`,
              },
              usePointStyle: true,
            },
          },
        }}
        data={{
          labels: [
            "Existing",
            "Existing + Increase",
          ],
          datasets: [
            {
              label: "Existing",
              data: [
                data.existing.mean,
                data.existing.mean,
              ],
              backgroundColor: colors.existing,
            },
            {
              label: "Car Shift",
              data: [
                0,
                data.carShift.mean,
              ],
              backgroundColor: colors.carShift,
            },
            {
              label: "Route Shift",
              data: [
                0,
                data.routeShift.mean,
              ],
              backgroundColor: colors.routeShift,
            },
            {
              label: "Induced Travel",
              data: [
                0,
                data.inducedTravel.mean,
              ],
              backgroundColor: colors.inducedTravel,
            },
            {
              label: "Shift from other modes",
              data: [
                0,
                data.otherShift.mean,
              ],
              backgroundColor: colors.otherShift,
            }
          ],
        }}
        plugins={[
          {
            id: 'legendMargin',
            beforeInit(chart) {
              const originalFit = chart.legend.fit;

              chart.legend.fit = function fit() {
                // Call the original function to bind the correct context
                originalFit.bind(chart.legend)();

                this.height += 15;
              };
            }
          }
        ]}
      />
    </div>
  );
};

export default StackedBar;
