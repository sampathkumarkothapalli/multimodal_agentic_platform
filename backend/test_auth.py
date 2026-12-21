import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

import auth
import server
from auth import LoginRequest, SignupRequest, get_current_user


class AuthenticationTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.database_patch = patch.object(auth, "DB_PATH", Path(self.temp_dir.name) / "users.db")
        self.database_patch.start()
        self.environment_patch = patch.dict(os.environ, {
            "JWT_SECRET_KEY": "test-secret-key-with-at-least-32-bytes",
            "JWT_ALGORITHM": "HS256",
            "JWT_EXPIRE_MINUTES": "60",
        })
        self.environment_patch.start()
        auth.initialize_user_store()

    def tearDown(self):
        self.environment_patch.stop()
        self.database_patch.stop()
        self.temp_dir.cleanup()

    def signup(self):
        return server.signup(SignupRequest(
            name="Test User",
            email="test@example.com",
            password="secure-test-password",
        ))

    def test_signup_login_and_current_user(self):
        created = self.signup()
        self.assertEqual(created.token_type, "bearer")
        self.assertFalse(hasattr(created.user, "password_hash"))
        credentials = HTTPAuthorizationCredentials(
            scheme="Bearer",
            credentials=created.access_token,
        )
        current = server.auth_me(get_current_user(credentials))
        self.assertEqual(current, created.user.model_dump())

        login = server.login(LoginRequest(
            email="TEST@example.com",
            password="secure-test-password",
        ))
        self.assertEqual(login.user, created.user)

    def test_duplicate_signup_and_invalid_login_are_rejected(self):
        self.signup()
        with self.assertRaises(HTTPException) as duplicate:
            server.signup(SignupRequest(
                name="Other User",
                email="TEST@example.com",
                password="secure-test-password",
            ))
        self.assertEqual(duplicate.exception.status_code, 409)

        with self.assertRaises(HTTPException) as invalid:
            server.login(LoginRequest(
                email="test@example.com",
                password="incorrect-password",
            ))
        self.assertEqual(invalid.exception.status_code, 401)

    def test_missing_or_invalid_token_is_unauthorized(self):
        for credentials in (
            None,
            HTTPAuthorizationCredentials(scheme="Bearer", credentials="not-a-jwt"),
        ):
            with self.subTest(credentials=credentials), self.assertRaises(HTTPException) as raised:
                get_current_user(credentials)
            self.assertEqual(raised.exception.status_code, 401)

    def test_signup_rejects_placeholder_jwt_secret_without_creating_account(self):
        with patch.dict(os.environ, {"JWT_SECRET_KEY": "replace_with_a_strong_random_secret"}):
            with self.assertRaises(HTTPException) as raised:
                server.signup(SignupRequest(
                    name="Unconfigured User",
                    email="unconfigured@example.com",
                    password="secure-test-password",
                ))
        self.assertEqual(raised.exception.status_code, 503)
        self.assertIsNone(auth.get_user_by_email("unconfigured@example.com"))

    def test_protected_rag_routes_and_public_health_route(self):
        protected_paths = {"/space", "/sources/text", "/sources/url", "/sources/file", "/sources/{source_id}", "/ask"}
        routes = {route.path: route for route in server.app.routes if hasattr(route, "dependant")}
        for path in protected_paths:
            with self.subTest(path=path):
                dependencies = routes[path].dependant.dependencies
                self.assertTrue(any(dependency.call is get_current_user for dependency in dependencies))
        self.assertEqual(routes["/health"].dependant.dependencies, [])

    def test_cors_configuration_allows_authorization_header(self):
        cors = next(middleware for middleware in server.app.user_middleware if middleware.cls.__name__ == "CORSMiddleware")
        self.assertIn("http://localhost:5177", cors.kwargs["allow_origins"])
        self.assertIn("http://127.0.0.1:5177", cors.kwargs["allow_origins"])
        self.assertIn("Authorization", cors.kwargs["allow_headers"])


if __name__ == "__main__":
    unittest.main()
