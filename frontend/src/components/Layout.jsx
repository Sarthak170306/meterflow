import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
    return (
        <div className="min-h-screen flex flex-col max-w-7xl mx-auto">
            <Navbar />
            <main className="flex-1 px-4 pt-32 pb-12">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
