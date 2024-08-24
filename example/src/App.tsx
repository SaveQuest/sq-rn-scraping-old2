import { StatusBar } from 'expo-status-bar';
import {useState} from 'react';
import {Button, StyleSheet, Text, TextInput, View, ToastAndroid} from 'react-native';

import Client from "@sq-rn-scraping/client"
import {CardIssuer} from "@sq-rn-scraping/issuer";
import {Telecom} from "@sq-rn-scraping/issuer/kbpay/easypin/interfaces";

export default function App() {
  const [code, setCode] = useState("");
  const [text, setText] = useState("0. 대기화면");
  const client = new Client({issuer: CardIssuer.KBPay}).create();
  const easypin = client.easyPin().then()

  async function sendSMS() {
    await easypin.smsVerify.request(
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
        <TextInput value={code} onChangeText={setCode}/>
        <Button title={"SMS 인증번호 입력완료"} onPress={ async () => {
          await easypin.smsVerify.submit(code)
          setText("2. 인증 완료")
          ToastAndroid.show("2.SMS 인증 완료", ToastAndroid.SHORT)
        }} />
      </>}
      {text === "2. 인증 완료" && <>
        <TextInput value={code} onChangeText={setCode}/>
        <Button title={"간편인증 코드 등록"} onPress={ async () => {
          await easypin.smsVerify.submit(code)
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
});
