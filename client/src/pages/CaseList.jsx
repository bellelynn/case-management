import React, { useState, useEffect } from 'react';
import {
  Table, Button, Space, Tag, Card, Modal, Form,
  Input, Select, InputNumber, DatePicker, message, Popconfirm
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';

const { Search } = Input;

export default function CaseList() {
  const [data, setData] = useState([]);
  const [clients, setClients] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchCases();
    api.get('/api/clients').then((res) => setClients(res.data)).catch(() => {});
    api.get('/api/lawyers').then((res) => setLawyers(res.data)).catch(() => {});
  }, []);

  const fetchCases = () => {
    setLoading(true);
    api.get('/api/cases')
      .then((res) => setData(res.data))
      .catch(() => message.error('Failed to fetch cases from database.'))
      .finally(() => setLoading(false));
  };

  const showAddModal = () => {
    setEditingRecord(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (record) => {
    setEditingRecord(record);
    form.setFieldsValue({
      caseName: record.caseName,
      clientId: record.clientId,
      lawyerIds: record.lawyerIds || [],
      date: record.date ? dayjs(record.date) : null,
      amount: Number(record.amount),
      status: record.status,
    });
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingRecord(null);
  };

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      const payload = {
        caseName: values.caseName,
        clientId: values.clientId,
        lawyerIds: values.lawyerIds || [],
        date: values.date ? values.date.format('YYYY-MM-DD') : null,
        amount: values.amount,
        status: values.status,
      };

      setSaving(true);
      try {
        if (editingRecord) {
          await api.put(`/api/cases/${editingRecord.key}`, payload);
          message.success('Case updated successfully!');
        } else {
          await api.post('/api/cases', payload);
          message.success('New case created successfully!');
        }
        setIsModalVisible(false);
        form.resetFields();
        setEditingRecord(null);
        fetchCases();
      } catch {
        message.error('Failed to save case. Please try again.');
      } finally {
        setSaving(false);
      }
    });
  };

  const handleDelete = async (key) => {
    try {
      await api.delete(`/api/cases/${key}`);
      message.success('Case deleted successfully!');
      fetchCases();
    } catch {
      message.error('Failed to delete case.');
    }
  };

  const columns = [
    {
      title: 'Case Name',
      dataIndex: 'caseName',
      key: 'caseName',
      width: '18%',
      sorter: (a, b) => a.caseName.localeCompare(b.caseName),
      render: (text) => {
        const match = text.match(/^(.+?)\s*(#.+)$/);
        if (match) {
          return (
            <div>
              <b>{match[1]}</b>
              <br />
              <span style={{ color: '#999', fontSize: 12 }}>{match[2]}</span>
            </div>
          );
        }
        return <b>{text}</b>;
      },
    },
    {
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      width: '12%',
      ellipsis: true,
    },
    {
      title: 'Lawyer',
      dataIndex: 'lawyerName',
      key: 'lawyerName',
      width: '12%',
      ellipsis: true,
    },
    {
      title: 'Office',
      dataIndex: 'officeName',
      key: 'officeName',
      width: '12%',
      ellipsis: true,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: '10%',
      sorter: (a, b) => (a.date || '').localeCompare(b.date || ''),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '10%',
      align: 'right',
      sorter: (a, b) => Number(a.amount) - Number(b.amount),
      render: (amount) => <b>A${Number(amount).toLocaleString()}</b>,
    },
    {
      title: 'Status',
      key: 'status',
      dataIndex: 'status',
      width: '8%',
      align: 'center',
      filters: [
        { text: 'Created', value: 'Created' },
        { text: 'Pending', value: 'Pending' },
        { text: 'Closed', value: 'Closed' },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const color = status === 'Created' ? 'blue' : status === 'Closed' ? 'green' : 'orange';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      width: '8%',
      align: 'center',
      render: (_, record) => (
        <Button type="link" size="small" icon={<EditOutlined />} onClick={() => showEditModal(record)}>
          Edit
        </Button>
      ),
    },
  ];

  const filteredData = data.filter((item) => {
    const s = searchText.toLowerCase();
    return (
      (item.caseName && item.caseName.toLowerCase().includes(s)) ||
      (item.clientName && item.clientName.toLowerCase().includes(s)) ||
      (item.lawyerName && item.lawyerName.toLowerCase().includes(s))
    );
  });

  return (
    <Card
      title="Case Management"
      extra={
        <Space>
          <Search
            placeholder="Search cases..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 220 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={showAddModal}>
            Add Case
          </Button>
        </Space>
      }
    >
      <Table
        columns={columns}
        dataSource={filteredData}
        loading={loading}
        pagination={{ pageSize: 8, showTotal: (total) => `Total ${total} cases` }}
        size="middle"
      />

      <Modal
        title={editingRecord ? 'Edit Case' : 'Add New Case'}
        open={isModalVisible}
        onCancel={handleCancel}
        confirmLoading={saving}
        footer={[
          editingRecord && (
            <Popconfirm
              key="delete"
              title="Are you sure you want to delete this case?"
              onConfirm={() => {
                handleDelete(editingRecord.key);
                setIsModalVisible(false);
              }}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
            >
              <Button danger icon={<DeleteOutlined />}>Delete</Button>
            </Popconfirm>
          ),
          <Button key="cancel" onClick={handleCancel}>Cancel</Button>,
          <Button key="save" type="primary" onClick={handleOk} loading={saving}>Save</Button>,
        ].filter(Boolean)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="caseName" label="Case Name" rules={[{ required: true, message: 'Please enter a case name' }]}>
            <Input placeholder="e.g. Contract Dispute #2024-001" />
          </Form.Item>

          <Form.Item name="clientId" label="Client" rules={[{ required: true, message: 'Please select a client' }]}>
            <Select placeholder="Select a client" showSearch optionFilterProp="label">
              {clients.map((c) => (
                <Select.Option key={c.client_id} value={c.client_id} label={c.client_name}>
                  {c.client_name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="lawyerIds" label="Assigned Lawyers">
            <Select mode="multiple" placeholder="Select lawyers" showSearch optionFilterProp="label">
              {lawyers.map((l) => (
                <Select.Option key={l.lawyer_id} value={l.lawyer_id} label={l.lawyer_name}>
                  {l.lawyer_name} ({l.office_name})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Space style={{ display: 'flex', marginBottom: 8 }} align="baseline">
            <Form.Item name="date" label="Start Date">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="amount" label="Amount (A$)" rules={[{ required: true, message: 'Please enter amount' }]}>
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Space>

          <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Please select a status' }]}>
            <Select placeholder="Select status">
              <Select.Option value="Created">Created</Select.Option>
              <Select.Option value="Pending">Pending</Select.Option>
              <Select.Option value="Closed">Closed</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
