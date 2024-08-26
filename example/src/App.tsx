import { StatusBar } from 'expo-status-bar';
import {useState, useEffect} from 'react';
import {Button, StyleSheet, Text, TextInput, View, ToastAndroid} from 'react-native';

import {Client, CardIssuer, Telecom} from 'sq-rn-scraping';
import { KBPayEasyPin } from '../../src/issuer/kbpay/easypin';

export default function App() {
  const [code, setCode] = useState('');
  const [text, setText] = useState('0. 대기화면');
  // @ts-ignore
  const [client, setClient] = useState<Client | null>(null); // [1
  const [easypin, setEasyPin] = useState<KBPayEasyPin | null>(null);

  useEffect(() => {
    async function init() {
      const client = new Client({ issuer: CardIssuer.KBPay }).create();
      const easyPinInstance = await client.easyPin();
      setEasyPin(easyPinInstance); // easypin 상태 업데이트
    }
    init();
  }, []);

  async function sendSMS() {
    await easypin?.smsVerify.request(
      {
        name: "한유찬",
        telecom: Telecom.KT,
        phone: "010-5126-5895",
        SSNOFirst: "080717",
        SSNOSecond: "3"
      }
    )
    setText("1. 인증번호 전송됨")
    ToastAndroid.show("인증번호 전송됨", ToastAndroid.SHORT)
  }
  return (
    <View style={styles.container}>
      <Text style={{
        fontSize: 20,
      }}>sq-rn-scraping@1.0.0</Text>
      <Text style={{fontSize: 16}}>{text}</Text>
      <Text>KBPay VestPin 테스트 용입니다.</Text>
      {text === "0. 대기화면" && <Button title={"인증번호 전송"} onPress={sendSMS}/>}
      {text === "1. 인증번호 전송됨" && <>
        <TextInput value={code} onChangeText={setCode} style={styles.input}/>
        <Button title={"SMS 인증번호 입력완료"} onPress={ async () => {
          // @ts-ignore
          await easypin.smsVerify.submit(code)
          setCode('')
          setText("2. 인증 완료")
          ToastAndroid.show("2.SMS 인증 완료", ToastAndroid.SHORT)
        }} />
      </>}
      {text === "2. 인증 완료" && <>
        <TextInput value={code} onChangeText={setCode} style={styles.input}/>
        <Button title={"간편인증 코드 등록"} onPress={ async () => {
          const response = await easypin?.register("918325")
          console.log(response)
          setText("3. 등록 완료")
          ToastAndroid.show("3. 등록 완료", ToastAndroid.SHORT)
        }} />
      </>}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },
});
