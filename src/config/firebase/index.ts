import Env from '../env';

const ACCOUNT = {
  dev: {
    type: 'service_account',
    project_id: 'bolt-plus',
    private_key_id: '7abe2d1d8a1459241d8661fe47e8ed8ce833a4e2',
    private_key:
      '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDNWSvcPFeVh5c/\nZ6DRDwNiex1Wfr8XJbWGtEFOtx24xc0/wBh616wh3RTeTBLku8D4DCx4PXu0yT6b\nHjr8CuPfwmeTjr/2U4GLSBYuf4PmAVB1zsE9ixumMVvpkxrVAsos7PH462CAgXd+\n7rb7eQw0fe6vMylUKCrZTS/xU5WsO6tY37UMk4y4laFkMjmG81rIItZnZdmVcen5\nm4L7gbLqBuUDXpwJGqCkLCKfXoI6NTjEzwoH1Hmpb1fgKV95Vr2kSANOCYaITOVx\nYHmEBUIjIF6gyCxnOHBN4H87PxZdnVji/t9ZUqK5NYDKElJoku1FpbZSnyQIkagq\ncGl8CGXfAgMBAAECggEAUljE/u9vy/Xw0CtVUSCtIcvvKuVu6fBkSB125wMFtzgT\nI9J7vp9IVtgaaz6kgPdN3eq71ogJWKkvIvNPgg037l4+PO0My9IW6+y/gGwAT7cN\nNgDweyaSsuWuTw9/vhX9T2DBdCmnrEC+07cUx+l13IL3uWhR1X66GCQc6rCzH7qh\n65uSqUjjSIpsXkk1jMZHwD033BI/+89DlLlo278oQQhIoNIbpbhr9Yncz8WXzwOu\nbkNzItz2HY9yX/19LtSuIReJQ+EV2+dFeRUR8UeqpMmO8D6rkdbjTlFoE7MZtWgm\n12pJJ0pJWsbc0Pn6rtvAvK8P2NlvJuw+QvY/Ct8YWQKBgQDt0te1cperyjPtHS69\nuovwA09FmoTBAMPj54jrAChShRVJ4nVLIxZsL1oVWxcY1ZL+ljn+GiGtyBS97XWw\n4vC/yNqR4nb1t3ZYIYGE+lu2dOllvsUZZ0jg4gbeauwx/HcyeWmZHUDFbEGiaXa7\n+2XV9FFQhHhIlXQOOxvcLSbjKwKBgQDdCu5UH93t/VE5OUX59mOI+uD80uXoUGxM\nV2YHQpWByMDYsJyDresEo4Uf7I7z6YYSYZso9Antw4MaxFOvF0WEFDNazr2w6/wR\n+DUc8IKhrkVuKjmWAnRHPUgidD3WjV+8VqfESSXCP+NSp+I90zUkF+27v/nfs/Tw\n6z5wrbT+HQKBgAtBtZATEnbBJWANx46Xa9Q6c+AZhjsUbDE3XlWxNjdhsTZED8U0\nrfUE8MCeBSPZyBFgzvHmDr4JAGJVAQMUWszZFu9cxsCupF1biKPgrcKfGgUE2JNx\nPhPW3vhcGz3qc0HiWUs0BULS8vBbCZGwPou3+rlS69aTrGCYD6OGR5btAoGBAIwi\n2vgQf/Xa7Ly3t8qCT5ZPX4ZJ+qIvIom/uxqNNxXh/YkjZwcAowf813Bm3DZ87ZgH\ns4PiO802b47vuxI9UcArwmcmvRJGeje2QY4IWPlB8Biownt9MNTdYDcftPiqBnD0\nC0ahDUQ6ltcXQpLprT4lwX2Pd05A2+BFc/+h0SZtAoGBANm1m8edukBRahnL8xbB\nZ0EBuKcPatuLLFMZiFtV/5vRSR4N7lfF1/06K1+0LdQyzfluD5t/sC22/EfxKF7W\nRX0hPSM8LCdpSIc+cegN7dvzQl7PyN2SKhySarmMdTYguT1S/rFw5x+IdkG9HISO\nDRsMlAmXS1Spmt2L6lTWDCPV\n-----END PRIVATE KEY-----\n',
    client_email: 'firebase-adminsdk-r4k28@bolt-plus.iam.gserviceaccount.com',
    client_id: '116154762598423778746',
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    client_x509_cert_url:
      'https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-r4k28%40bolt-plus.iam.gserviceaccount.com',
  },
  staging: {
    type: 'service_account',
    project_id: 'bolt-plus',
    private_key_id: '7abe2d1d8a1459241d8661fe47e8ed8ce833a4e2',
    private_key:
      '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDNWSvcPFeVh5c/\nZ6DRDwNiex1Wfr8XJbWGtEFOtx24xc0/wBh616wh3RTeTBLku8D4DCx4PXu0yT6b\nHjr8CuPfwmeTjr/2U4GLSBYuf4PmAVB1zsE9ixumMVvpkxrVAsos7PH462CAgXd+\n7rb7eQw0fe6vMylUKCrZTS/xU5WsO6tY37UMk4y4laFkMjmG81rIItZnZdmVcen5\nm4L7gbLqBuUDXpwJGqCkLCKfXoI6NTjEzwoH1Hmpb1fgKV95Vr2kSANOCYaITOVx\nYHmEBUIjIF6gyCxnOHBN4H87PxZdnVji/t9ZUqK5NYDKElJoku1FpbZSnyQIkagq\ncGl8CGXfAgMBAAECggEAUljE/u9vy/Xw0CtVUSCtIcvvKuVu6fBkSB125wMFtzgT\nI9J7vp9IVtgaaz6kgPdN3eq71ogJWKkvIvNPgg037l4+PO0My9IW6+y/gGwAT7cN\nNgDweyaSsuWuTw9/vhX9T2DBdCmnrEC+07cUx+l13IL3uWhR1X66GCQc6rCzH7qh\n65uSqUjjSIpsXkk1jMZHwD033BI/+89DlLlo278oQQhIoNIbpbhr9Yncz8WXzwOu\nbkNzItz2HY9yX/19LtSuIReJQ+EV2+dFeRUR8UeqpMmO8D6rkdbjTlFoE7MZtWgm\n12pJJ0pJWsbc0Pn6rtvAvK8P2NlvJuw+QvY/Ct8YWQKBgQDt0te1cperyjPtHS69\nuovwA09FmoTBAMPj54jrAChShRVJ4nVLIxZsL1oVWxcY1ZL+ljn+GiGtyBS97XWw\n4vC/yNqR4nb1t3ZYIYGE+lu2dOllvsUZZ0jg4gbeauwx/HcyeWmZHUDFbEGiaXa7\n+2XV9FFQhHhIlXQOOxvcLSbjKwKBgQDdCu5UH93t/VE5OUX59mOI+uD80uXoUGxM\nV2YHQpWByMDYsJyDresEo4Uf7I7z6YYSYZso9Antw4MaxFOvF0WEFDNazr2w6/wR\n+DUc8IKhrkVuKjmWAnRHPUgidD3WjV+8VqfESSXCP+NSp+I90zUkF+27v/nfs/Tw\n6z5wrbT+HQKBgAtBtZATEnbBJWANx46Xa9Q6c+AZhjsUbDE3XlWxNjdhsTZED8U0\nrfUE8MCeBSPZyBFgzvHmDr4JAGJVAQMUWszZFu9cxsCupF1biKPgrcKfGgUE2JNx\nPhPW3vhcGz3qc0HiWUs0BULS8vBbCZGwPou3+rlS69aTrGCYD6OGR5btAoGBAIwi\n2vgQf/Xa7Ly3t8qCT5ZPX4ZJ+qIvIom/uxqNNxXh/YkjZwcAowf813Bm3DZ87ZgH\ns4PiO802b47vuxI9UcArwmcmvRJGeje2QY4IWPlB8Biownt9MNTdYDcftPiqBnD0\nC0ahDUQ6ltcXQpLprT4lwX2Pd05A2+BFc/+h0SZtAoGBANm1m8edukBRahnL8xbB\nZ0EBuKcPatuLLFMZiFtV/5vRSR4N7lfF1/06K1+0LdQyzfluD5t/sC22/EfxKF7W\nRX0hPSM8LCdpSIc+cegN7dvzQl7PyN2SKhySarmMdTYguT1S/rFw5x+IdkG9HISO\nDRsMlAmXS1Spmt2L6lTWDCPV\n-----END PRIVATE KEY-----\n',
    client_email: 'firebase-adminsdk-r4k28@bolt-plus.iam.gserviceaccount.com',
    client_id: '116154762598423778746',
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    client_x509_cert_url:
      'https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-r4k28%40bolt-plus.iam.gserviceaccount.com',
  },
  testing: {
    type: 'service_account',
    project_id: 'bolt-plus',
    private_key_id: '7abe2d1d8a1459241d8661fe47e8ed8ce833a4e2',
    private_key:
      '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDNWSvcPFeVh5c/\nZ6DRDwNiex1Wfr8XJbWGtEFOtx24xc0/wBh616wh3RTeTBLku8D4DCx4PXu0yT6b\nHjr8CuPfwmeTjr/2U4GLSBYuf4PmAVB1zsE9ixumMVvpkxrVAsos7PH462CAgXd+\n7rb7eQw0fe6vMylUKCrZTS/xU5WsO6tY37UMk4y4laFkMjmG81rIItZnZdmVcen5\nm4L7gbLqBuUDXpwJGqCkLCKfXoI6NTjEzwoH1Hmpb1fgKV95Vr2kSANOCYaITOVx\nYHmEBUIjIF6gyCxnOHBN4H87PxZdnVji/t9ZUqK5NYDKElJoku1FpbZSnyQIkagq\ncGl8CGXfAgMBAAECggEAUljE/u9vy/Xw0CtVUSCtIcvvKuVu6fBkSB125wMFtzgT\nI9J7vp9IVtgaaz6kgPdN3eq71ogJWKkvIvNPgg037l4+PO0My9IW6+y/gGwAT7cN\nNgDweyaSsuWuTw9/vhX9T2DBdCmnrEC+07cUx+l13IL3uWhR1X66GCQc6rCzH7qh\n65uSqUjjSIpsXkk1jMZHwD033BI/+89DlLlo278oQQhIoNIbpbhr9Yncz8WXzwOu\nbkNzItz2HY9yX/19LtSuIReJQ+EV2+dFeRUR8UeqpMmO8D6rkdbjTlFoE7MZtWgm\n12pJJ0pJWsbc0Pn6rtvAvK8P2NlvJuw+QvY/Ct8YWQKBgQDt0te1cperyjPtHS69\nuovwA09FmoTBAMPj54jrAChShRVJ4nVLIxZsL1oVWxcY1ZL+ljn+GiGtyBS97XWw\n4vC/yNqR4nb1t3ZYIYGE+lu2dOllvsUZZ0jg4gbeauwx/HcyeWmZHUDFbEGiaXa7\n+2XV9FFQhHhIlXQOOxvcLSbjKwKBgQDdCu5UH93t/VE5OUX59mOI+uD80uXoUGxM\nV2YHQpWByMDYsJyDresEo4Uf7I7z6YYSYZso9Antw4MaxFOvF0WEFDNazr2w6/wR\n+DUc8IKhrkVuKjmWAnRHPUgidD3WjV+8VqfESSXCP+NSp+I90zUkF+27v/nfs/Tw\n6z5wrbT+HQKBgAtBtZATEnbBJWANx46Xa9Q6c+AZhjsUbDE3XlWxNjdhsTZED8U0\nrfUE8MCeBSPZyBFgzvHmDr4JAGJVAQMUWszZFu9cxsCupF1biKPgrcKfGgUE2JNx\nPhPW3vhcGz3qc0HiWUs0BULS8vBbCZGwPou3+rlS69aTrGCYD6OGR5btAoGBAIwi\n2vgQf/Xa7Ly3t8qCT5ZPX4ZJ+qIvIom/uxqNNxXh/YkjZwcAowf813Bm3DZ87ZgH\ns4PiO802b47vuxI9UcArwmcmvRJGeje2QY4IWPlB8Biownt9MNTdYDcftPiqBnD0\nC0ahDUQ6ltcXQpLprT4lwX2Pd05A2+BFc/+h0SZtAoGBANm1m8edukBRahnL8xbB\nZ0EBuKcPatuLLFMZiFtV/5vRSR4N7lfF1/06K1+0LdQyzfluD5t/sC22/EfxKF7W\nRX0hPSM8LCdpSIc+cegN7dvzQl7PyN2SKhySarmMdTYguT1S/rFw5x+IdkG9HISO\nDRsMlAmXS1Spmt2L6lTWDCPV\n-----END PRIVATE KEY-----\n',
    client_email: 'firebase-adminsdk-r4k28@bolt-plus.iam.gserviceaccount.com',
    client_id: '116154762598423778746',
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    client_x509_cert_url:
      'https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-r4k28%40bolt-plus.iam.gserviceaccount.com',
  },
  prod: {
    type: 'service_account',
    project_id: 'bolt-plus',
    private_key_id: '7abe2d1d8a1459241d8661fe47e8ed8ce833a4e2',
    private_key:
      '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDNWSvcPFeVh5c/\nZ6DRDwNiex1Wfr8XJbWGtEFOtx24xc0/wBh616wh3RTeTBLku8D4DCx4PXu0yT6b\nHjr8CuPfwmeTjr/2U4GLSBYuf4PmAVB1zsE9ixumMVvpkxrVAsos7PH462CAgXd+\n7rb7eQw0fe6vMylUKCrZTS/xU5WsO6tY37UMk4y4laFkMjmG81rIItZnZdmVcen5\nm4L7gbLqBuUDXpwJGqCkLCKfXoI6NTjEzwoH1Hmpb1fgKV95Vr2kSANOCYaITOVx\nYHmEBUIjIF6gyCxnOHBN4H87PxZdnVji/t9ZUqK5NYDKElJoku1FpbZSnyQIkagq\ncGl8CGXfAgMBAAECggEAUljE/u9vy/Xw0CtVUSCtIcvvKuVu6fBkSB125wMFtzgT\nI9J7vp9IVtgaaz6kgPdN3eq71ogJWKkvIvNPgg037l4+PO0My9IW6+y/gGwAT7cN\nNgDweyaSsuWuTw9/vhX9T2DBdCmnrEC+07cUx+l13IL3uWhR1X66GCQc6rCzH7qh\n65uSqUjjSIpsXkk1jMZHwD033BI/+89DlLlo278oQQhIoNIbpbhr9Yncz8WXzwOu\nbkNzItz2HY9yX/19LtSuIReJQ+EV2+dFeRUR8UeqpMmO8D6rkdbjTlFoE7MZtWgm\n12pJJ0pJWsbc0Pn6rtvAvK8P2NlvJuw+QvY/Ct8YWQKBgQDt0te1cperyjPtHS69\nuovwA09FmoTBAMPj54jrAChShRVJ4nVLIxZsL1oVWxcY1ZL+ljn+GiGtyBS97XWw\n4vC/yNqR4nb1t3ZYIYGE+lu2dOllvsUZZ0jg4gbeauwx/HcyeWmZHUDFbEGiaXa7\n+2XV9FFQhHhIlXQOOxvcLSbjKwKBgQDdCu5UH93t/VE5OUX59mOI+uD80uXoUGxM\nV2YHQpWByMDYsJyDresEo4Uf7I7z6YYSYZso9Antw4MaxFOvF0WEFDNazr2w6/wR\n+DUc8IKhrkVuKjmWAnRHPUgidD3WjV+8VqfESSXCP+NSp+I90zUkF+27v/nfs/Tw\n6z5wrbT+HQKBgAtBtZATEnbBJWANx46Xa9Q6c+AZhjsUbDE3XlWxNjdhsTZED8U0\nrfUE8MCeBSPZyBFgzvHmDr4JAGJVAQMUWszZFu9cxsCupF1biKPgrcKfGgUE2JNx\nPhPW3vhcGz3qc0HiWUs0BULS8vBbCZGwPou3+rlS69aTrGCYD6OGR5btAoGBAIwi\n2vgQf/Xa7Ly3t8qCT5ZPX4ZJ+qIvIom/uxqNNxXh/YkjZwcAowf813Bm3DZ87ZgH\ns4PiO802b47vuxI9UcArwmcmvRJGeje2QY4IWPlB8Biownt9MNTdYDcftPiqBnD0\nC0ahDUQ6ltcXQpLprT4lwX2Pd05A2+BFc/+h0SZtAoGBANm1m8edukBRahnL8xbB\nZ0EBuKcPatuLLFMZiFtV/5vRSR4N7lfF1/06K1+0LdQyzfluD5t/sC22/EfxKF7W\nRX0hPSM8LCdpSIc+cegN7dvzQl7PyN2SKhySarmMdTYguT1S/rFw5x+IdkG9HISO\nDRsMlAmXS1Spmt2L6lTWDCPV\n-----END PRIVATE KEY-----\n',
    client_email: 'firebase-adminsdk-r4k28@bolt-plus.iam.gserviceaccount.com',
    client_id: '116154762598423778746',
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
    client_x509_cert_url:
      'https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-r4k28%40bolt-plus.iam.gserviceaccount.com',
  },
}[Env.APP_ENV];

const FIREBASE_API_KEY = Env.FIREBASE_API_KEY;

const FIREBASE_DB_BOLT_PLUS = {
  prod: 'https://bolt-plus.firebaseio.com',
  staging: 'https://bolt-plus-staging.firebaseio.com',
  testing: 'https://bolt-plus-testing.firebaseio.com',
  dev: 'https://bolt-plus.firebaseio.com',
}[Env.APP_ENV];

const FIREBASE_DYNAMIC_BASE_URL = `https://firebasedynamiclinks.googleapis.com/v1/shortLinks?key=${FIREBASE_API_KEY}`;

export default { ACCOUNT, FIREBASE_DB_BOLT_PLUS, FIREBASE_DYNAMIC_BASE_URL };
