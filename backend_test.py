import requests
import sys
import json
from datetime import datetime

class GlazingHubAPITester:
    def __init__(self, base_url="https://glazing-hub.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.session_id = f"test-session-{datetime.now().strftime('%Y%m%d-%H%M%S')}"

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_admin_register(self):
        """Test admin registration"""
        admin_data = {
            "name": f"Test Admin {datetime.now().strftime('%H%M%S')}",
            "email": f"admin{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!"
        }
        success, response = self.run_test("Admin Registration", "POST", "admin/register", 200, admin_data)
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_admin_login(self):
        """Test admin login with existing credentials"""
        login_data = {
            "email": "admin@test.com",
            "password": "admin123"
        }
        success, response = self.run_test("Admin Login", "POST", "admin/login", 200, login_data)
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_products_crud(self):
        """Test product CRUD operations"""
        # Get products
        success, products = self.run_test("Get Products", "GET", "products", 200)
        if not success:
            return False

        print(f"   Found {len(products)} products")

        # Test category filtering
        success, windows = self.run_test("Get Windows", "GET", "products?category=Windows", 200)
        if success:
            print(f"   Found {len(windows)} windows")

        # Test featured products
        success, featured = self.run_test("Get Featured Products", "GET", "products?featured=true", 200)
        if success:
            print(f"   Found {len(featured)} featured products")

        # Create new product (requires auth)
        if self.token:
            product_data = {
                "name": "Test UPVC Window",
                "category": "Windows",
                "description": "Test window for API testing",
                "features": ["Energy efficient", "Double glazed", "10 year warranty"],
                "price_range": "£500 - £800",
                "image_url": "https://example.com/test-window.jpg",
                "is_featured": False
            }
            success, new_product = self.run_test("Create Product", "POST", "products", 200, product_data)
            if success and 'id' in new_product:
                product_id = new_product['id']
                print(f"   Created product ID: {product_id}")

                # Get specific product
                success, _ = self.run_test("Get Product by ID", "GET", f"products/{product_id}", 200)

                # Update product
                product_data['name'] = "Updated Test Window"
                success, _ = self.run_test("Update Product", "PUT", f"products/{product_id}", 200, product_data)

                # Delete product
                success, _ = self.run_test("Delete Product", "DELETE", f"products/{product_id}", 200)

        return True

    def test_services_crud(self):
        """Test service CRUD operations"""
        # Get services
        success, services = self.run_test("Get Services", "GET", "services", 200)
        if not success:
            return False

        print(f"   Found {len(services)} services")

        # Create new service (requires auth)
        if self.token:
            service_data = {
                "title": "Test Installation Service",
                "description": "Professional installation service for testing",
                "icon": "🔧",
                "features": ["Professional installation", "Quality guarantee", "After-sales support"]
            }
            success, new_service = self.run_test("Create Service", "POST", "services", 200, service_data)
            if success and 'id' in new_service:
                service_id = new_service['id']
                print(f"   Created service ID: {service_id}")

                # Update service
                service_data['title'] = "Updated Test Service"
                success, _ = self.run_test("Update Service", "PUT", f"services/{service_id}", 200, service_data)

                # Delete service
                success, _ = self.run_test("Delete Service", "DELETE", f"services/{service_id}", 200)

        return True

    def test_inquiries(self):
        """Test inquiry creation and management"""
        # Create inquiry
        inquiry_data = {
            "name": "Test Customer",
            "email": "customer@test.com",
            "phone": "+44 123 456 7890",
            "property_type": "Residential House",
            "project_timeline": "1-3 months",
            "budget_range": "£5,000 - £10,000",
            "message": "I'm interested in new UPVC windows for my home."
        }
        success, new_inquiry = self.run_test("Create Inquiry", "POST", "inquiries", 200, inquiry_data)
        if not success:
            return False

        inquiry_id = new_inquiry.get('id')
        print(f"   Created inquiry ID: {inquiry_id}")

        # Get inquiries (requires auth)
        if self.token:
            success, inquiries = self.run_test("Get Inquiries", "GET", "inquiries", 200)
            if success:
                print(f"   Found {len(inquiries)} inquiries")

            # Update inquiry status
            if inquiry_id:
                success, _ = self.run_test("Update Inquiry Status", "PUT", f"inquiries/{inquiry_id}?status=contacted", 200)

        return True

    def test_chat_functionality(self):
        """Test chat/AI functionality"""
        chat_data = {
            "message": "Hello, I'm interested in UPVC windows for my home. Can you help me?",
            "session_id": self.session_id
        }
        success, response = self.run_test("Chat Message", "POST", "chat", 200, chat_data)
        if success and 'response' in response:
            print(f"   AI Response: {response['response'][:100]}...")
            
            # Test follow-up message
            follow_up = {
                "message": "What are the energy efficiency ratings?",
                "session_id": self.session_id
            }
            success, _ = self.run_test("Chat Follow-up", "POST", "chat", 200, follow_up)
            return success
        return False

    def test_chat_sessions(self):
        """Test chat session management (requires auth)"""
        if not self.token:
            print("⚠️  Skipping chat sessions test - no auth token")
            return True

        success, sessions = self.run_test("Get Chat Sessions", "GET", "chat/sessions", 200)
        if success:
            print(f"   Found {len(sessions)} chat sessions")

        # Get specific session history
        success, history = self.run_test("Get Chat History", "GET", f"chat/{self.session_id}", 200)
        if success:
            print(f"   Found {len(history)} messages in session")

        return success

    def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting Glazing Hub API Tests")
        print(f"   Base URL: {self.base_url}")
        print("=" * 60)

        # Test basic connectivity
        if not self.test_root_endpoint():
            print("❌ Root endpoint failed - stopping tests")
            return False

        # Test admin functionality
        print("\n📋 Testing Admin Authentication...")
        if not self.test_admin_register():
            print("⚠️  Admin registration failed, trying login...")
            if not self.test_admin_login():
                print("⚠️  Admin login also failed, continuing without auth...")

        # Test core functionality
        print("\n🏠 Testing Products...")
        self.test_products_crud()

        print("\n🔧 Testing Services...")
        self.test_services_crud()

        print("\n📝 Testing Inquiries...")
        self.test_inquiries()

        print("\n🤖 Testing Chat/AI...")
        self.test_chat_functionality()

        print("\n💬 Testing Chat Sessions...")
        self.test_chat_sessions()

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print(f"\n❌ Failed Tests ({len(self.failed_tests)}):")
            for failure in self.failed_tests:
                print(f"   • {failure.get('test', 'Unknown')}: {failure.get('error', failure.get('actual', 'Unknown error'))}")

        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"\n🎯 Success Rate: {success_rate:.1f}%")
        
        return success_rate > 80

def main():
    tester = GlazingHubAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())