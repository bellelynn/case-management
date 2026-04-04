import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Spin } from 'antd';
import { FolderOpenOutlined, FileDoneOutlined, SyncOutlined, TransactionOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import api from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCases: 0,
    inProgress: 0,
    closed: 0,
    totalRevenue: 0,
  });
  const [chartData, setChartData] = useState({ months: [], newCases: [], closedCases: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [casesRes, statsRes] = await Promise.all([
          api.get('/api/cases'),
          api.get('/api/cases/monthly-stats'),
        ]);

        const cases = casesRes.data;
        setStats({
          totalCases: cases.length,
          inProgress: cases.filter((c) => c.status === 'Created' || c.status === 'Pending').length,
          closed: cases.filter((c) => c.status === 'Closed').length,
          totalRevenue: cases.reduce((sum, c) => sum + Number(c.amount || 0), 0),
        });

        const rows = statsRes.data;
        setChartData({
          months: rows.map((r) => r.month),
          newCases: rows.map((r) => Number(r.newCases)),
          closedCases: rows.map((r) => Number(r.closedCases)),
        });
      } catch {
        console.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const chartOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['New Cases', 'Closed Cases'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '10%', containLabel: true },
    xAxis: { type: 'category', data: chartData.months },
    yAxis: { type: 'value' },
    series: [
      {
        name: 'New Cases',
        data: chartData.newCases,
        type: 'bar',
        itemStyle: { color: '#1890ff', borderRadius: [4, 4, 0, 0] },
      },
      {
        name: 'Closed Cases',
        data: chartData.closedCases,
        type: 'line',
        smooth: true,
        itemStyle: { color: '#52c41a' },
        areaStyle: { color: 'rgba(82, 196, 26, 0.1)' },
      },
    ],
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" tip="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div style={{ padding: '10px' }}>
      <h2 style={{ marginBottom: '24px', color: '#333' }}>Law Firm Overview</h2>

      <Row gutter={16}>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: '10px' }}>
            <Statistic title="Total Cases" value={stats.totalCases} prefix={<FolderOpenOutlined style={{ color: '#1890ff' }} />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: '10px' }}>
            <Statistic title="In Progress" value={stats.inProgress} prefix={<SyncOutlined spin style={{ color: '#faad14' }} />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: '10px' }}>
            <Statistic title="Closed" value={stats.closed} prefix={<FileDoneOutlined style={{ color: '#52c41a' }} />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: '10px' }}>
            <Statistic title="Est. Revenue" value={stats.totalRevenue} prefix={<TransactionOutlined style={{ color: '#f5222d' }} />} suffix="AUD" />
          </Card>
        </Col>
      </Row>

      <Row style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card title="Case Growth Trend (Last 6 Months)" hoverable style={{ borderRadius: '10px' }}>
            <ReactECharts option={chartOption} style={{ height: '350px', width: '100%' }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
