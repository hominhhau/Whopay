import React from "react";
import { View, Platform, Dimensions } from "react-native";
import { WebView } from "react-native-webview";

type PieDatum = {
  name: string;
  y: number;
  color?: string;
};

type HighchartsPieProps = {
  data: PieDatum[];
  total: number;
  title?: string;
  height?: number;
};

const htmlTemplate = (chartTitle: string, seriesData: PieDatum[], totalValue: number) => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, maximum-scale=1"
    />
    <style>
      html, body, #container { height: 100%; margin: 0; padding: 0; background: transparent; }
      .highcharts-credits { display: none !important; }
    </style>
    <script src="https://code.highcharts.com/highcharts.js"></script>
    <script src="https://code.highcharts.com/modules/accessibility.js"></script>
  </head>
  <body>
    <div id="container"></div>
    <script>
      document.addEventListener("DOMContentLoaded", function () {
        Highcharts.chart('container', {
          chart: {
            type: 'pie',
            backgroundColor: 'transparent',
            spacing: [10, 10, 10, 10],
            custom: {},
            events: {
              render() {
                const chart = this,
                      series = chart.series[0];
                let customLabel = chart.options.chart.custom.label;
                if (!customLabel) {
                  customLabel = chart.options.chart.custom.label =
                    chart.renderer.label(
                      'Total<br/>' + '<strong>${totalValue.toLocaleString('vi-VN')} VND</strong>'
                    )
                    .css({
                      color: 'var(--highcharts-neutral-color-100, #000)',
                      textAnchor: 'middle'
                    })
                    .add();
                }
                const x = series.center[0] + chart.plotLeft,
                      y = series.center[1] + chart.plotTop - (customLabel.attr('height') / 2);
                customLabel.attr({ x, y });
                customLabel.css({ fontSize: (series.center[2] / 16) + 'px' });
              }
            }
          },
          title: { text: ${JSON.stringify(chartTitle)} },
          subtitle: { text: '' },
          tooltip: { 
            pointFormatter: function () {
              return '<span style="color:' + this.color + '">●</span> ' + this.name + ': <b>' + Highcharts.numberFormat(this.percentage, 0, '.', ',') + '%</b><br/>';
            }
          },
          legend: { enabled: false },
          accessibility: {
            point: { valueSuffix: '%' }
          },
          plotOptions: {
            series: {
              allowPointSelect: true,
              cursor: 'pointer',
              borderRadius: 8,
              dataLabels: [{
                enabled: true,
                distance: 20,
                format: '{point.name}'
              }, {
                enabled: true,
                distance: -15,
                format: '{point.percentage:.0f}%',
                style: { fontSize: '0.9em' }
              }],
              showInLegend: true
            },
            pie: {
              innerSize: '62%',
              size: '82%',
              center: ['50%', '50%']
            }
          },
          series: [{
            name: 'Tỷ trọng',
            colorByPoint: true,
            data: ${JSON.stringify(seriesData)}
          }]
        });
      });
    </script>
  </body>
</html>
`;

export default function HighchartsPie({
  data,
  total,
  title = "Cơ cấu chi tiêu",
  height = 250,
}: HighchartsPieProps) {
  const screenWidth = Dimensions.get("window").width;
  const html = htmlTemplate(title, data, total);

  return (
    <View
      style={{
        width: screenWidth - 50,
        height,
        alignSelf: "center",
        overflow: "hidden",
        borderRadius: 16,
      }}
    >
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={{ backgroundColor: "transparent" }}
        scrollEnabled={false}
        androidHardwareAccelerationDisabled={false}
        automaticallyAdjustContentInsets
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}


