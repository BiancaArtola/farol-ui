import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TablePagination, type TablePaginationProps } from "./TablePagination";

const meta = {
  title: "Components/TablePagination",
  component: TablePagination,
  args: { page: 1, pageSize: 25, total: 138, onChange: () => undefined },
} satisfies Meta<typeof TablePagination>;

export default meta;
type Story = StoryObj<typeof meta>;

const Interactive = (props: TablePaginationProps) => {
  const [state, setState] = useState({
    page: props.page,
    pageSize: props.pageSize,
  });
  return <TablePagination {...props} {...state} onChange={setState} />;
};

export const Default: Story = { render: (args) => <Interactive {...args} /> };

export const UnaSolaPagina: Story = {
  args: { total: 12 },
  render: (args) => <Interactive {...args} />,
};

export const EnIngles: Story = {
  args: {
    pageSizeLabel: "Rows per page",
    paginationLabel: "Pagination",
    previousLabel: "Previous",
    nextLabel: "Next",
    formatPageLabel: (page) => `Page ${page}`,
    formatRange: (first, last, total) => `${first}–${last} of ${total}`,
  },
  render: (args) => <Interactive {...args} />,
};
