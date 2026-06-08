export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
}
export const products: Product[] = [
  {
    id: 1,
    name: "angular",
    price: 100,
    description: "this is a modern javascript framework for building web applications with components and zoneless change detection system"
  },
  {
    id: 2,
    name: "react",
    price: 200,
    description: "this is a modern javascript library for building web applications with components and jsx"
  },
  {
    id: 3,
    name: "vue",
    price: 300,
    description: "this is a modern javascript framework for building web applications with components and reactivity"
  }
];